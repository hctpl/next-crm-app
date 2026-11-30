import { inngest } from "@/inngest/client";
import { prismadb } from "@/lib/prisma";
import { decrypt } from "@/lib/email-crypto";
import { EmailFolder, EmailSendProvider } from "@prisma/client";
import Imap from "imap";
import { connectImap, fetchHeaders, type ParsedHeader } from "@/inngest/lib/imap-utils";
import {
  capImapUids,
  EMAIL_INITIAL_IMPORT_MAX,
  EMAIL_SYNC_BATCH_MAX,
  nextBackfillBefore,
  selectBackfillUids,
  watermarkAfterFetch,
} from "@/lib/email/sync-limits";
import { syncResendInbound } from "@/lib/email/resend-inbound";
import { invalidateMailboxCache } from "@/lib/email/mailbox-cache";
import { getDelegateUserIdsForAccount } from "@/lib/email/delegate-storage";

const LINK_CRM_FANOUT_CHUNK = 40;

async function searchUidRange(
  imap: Imap,
  folderName: string,
  range: string
): Promise<number[]> {
  return new Promise((resolve, reject) => {
    imap.openBox(folderName, true, (err) => {
      if (err) return reject(err);
      imap.search([["UID", range]], (searchErr, uids) => {
        if (searchErr) return reject(searchErr);
        imap.closeBox(() => resolve(uids ?? []));
      });
    });
  });
}

export const emailSyncAccount = inngest.createFunction(
  {
    id: "email-sync-account",
    name: "Email: Sync Account",
    concurrency: { limit: 5 },
    triggers: [{ event: "email/sync-account" }],
  },
  async ({ event, step }) => {
    const { accountId } = event.data as { accountId: string };

    const account = await step.run("fetch-account", () =>
      prismadb.emailAccount.findUnique({ where: { id: accountId } })
    );
    if (!account) return { skipped: "account not found" };
    if (account.sendProvider === EmailSendProvider.RESEND) {
      return await step.run("sync-resend-inbound", () =>
        syncResendInbound(accountId)
      );
    }
    const encryptedPassword = account.passwordEncrypted;
    if (!encryptedPassword) {
      return { skipped: "no mailbox credentials" };
    }

    const sentFolder = account.sentFolderName || "Sent";
    const inboxLast = account.inboxLastUid ?? 0;
    const sentLast = account.sentLastUid ?? 0;
    const inboxBackfillStart =
      account.inboxBackfillBefore == null ? inboxLast : account.inboxBackfillBefore;
    const sentBackfillStart = account.sentBackfillBefore == null ? sentLast : account.sentBackfillBefore;

    // Step: search for new UIDs in both folders (fast — no body download)
    // Use separate IMAP connections per folder to avoid openBox/closeBox race conditions
    const { inboxUids, sentUids, inboxOlderUids, sentOlderUids } = await step.run(
      "search-uids",
      async () => {
        const pwd = decrypt(encryptedPassword);
        const acc = { username: account.username, password: pwd, imapHost: account.imapHost, imapPort: account.imapPort, imapSsl: account.imapSsl, allowSelfSignedTls: account.allowSelfSignedTls };
        const inboxForward = inboxLast > 0 ? `${inboxLast + 1}:*` : "1:*";
        const sentForward = sentLast > 0 ? `${sentLast + 1}:*` : "1:*";
        const [inbox, sent, inboxOlder, sentOlder] = await Promise.all([
          connectImap(acc).then(async (imap) => {
            try { return await searchUidRange(imap, "INBOX", inboxForward); }
            finally { imap.end(); }
          }),
          connectImap(acc).then(async (imap) => {
            try {
              return await searchUidRange(imap, sentFolder, sentForward);
            } catch (sentErr) {
              console.warn(`[email-sync] Could not search sent folder '${sentFolder}':`, sentErr);
              return [] as number[];
            } finally {
              imap.end();
            }
          }),
          inboxBackfillStart > 1
            ? connectImap(acc).then(async (imap) => {
                try { return await searchUidRange(imap, "INBOX", `1:${inboxBackfillStart - 1}`); }
                finally { imap.end(); }
              }).catch((error) => {
                console.warn("[email-sync] inbox history search failed:", error);
                return null;
              })
            : Promise.resolve([] as number[]),
          sentBackfillStart > 1
            ? connectImap(acc).then(async (imap) => {
                try { return await searchUidRange(imap, sentFolder, `1:${sentBackfillStart - 1}`); }
                finally { imap.end(); }
              }).catch((error) => {
                console.warn("[email-sync] sent history search failed:", error);
                return null;
              })
            : Promise.resolve([] as number[]),
        ]);
        return {
          inboxUids: inbox,
          sentUids: sent,
          inboxOlderUids: inboxOlder,
          sentOlderUids: sentOlder,
        };
      }
    );

    const inboxForwardCap = capImapUids(
      inboxUids,
      inboxLast,
      inboxLast === 0 ? EMAIL_INITIAL_IMPORT_MAX : EMAIL_SYNC_BATCH_MAX
    );
    const sentForwardCap = capImapUids(
      sentUids,
      sentLast,
      sentLast === 0 ? EMAIL_INITIAL_IMPORT_MAX : EMAIL_SYNC_BATCH_MAX
    );
    const inboxOlderCap = selectBackfillUids(inboxOlderUids ?? [], inboxBackfillStart, EMAIL_SYNC_BATCH_MAX);
    const sentOlderCap = selectBackfillUids(sentOlderUids ?? [], sentBackfillStart, EMAIL_SYNC_BATCH_MAX);
    const inboxCap = Array.from(new Set([...inboxForwardCap, ...inboxOlderCap]));
    const sentCap = Array.from(new Set([...sentForwardCap, ...sentOlderCap]));

    if (inboxCap.length === 0 && sentCap.length === 0) {
      await step.run("update-synced-at", () =>
        prismadb.emailAccount.update({
          where: { id: accountId },
          data: {
            lastSyncedAt: new Date(),
            inboxBackfillBefore:
              inboxOlderUids === null ? account.inboxBackfillBefore : inboxBackfillStart > 1 ? 0 : account.inboxBackfillBefore,
            sentBackfillBefore:
              sentOlderUids === null ? account.sentBackfillBefore : sentBackfillStart > 1 ? 0 : account.sentBackfillBefore,
          },
        })
      );
      return { synced: 0, newMessages: 0 };
    }

    // Step: fetch headers only — separate connections per folder to avoid box-state conflicts
    const { inboxHeaders, sentHeaders } = await step.run("fetch-headers", async () => {
      const pwd = decrypt(encryptedPassword);
      const acc = { username: account.username, password: pwd, imapHost: account.imapHost, imapPort: account.imapPort, imapSsl: account.imapSsl, allowSelfSignedTls: account.allowSelfSignedTls };
      const [inbox, sent] = await Promise.all([
        inboxCap.length > 0
          ? connectImap(acc).then(async (imap) => {
              try {
                await new Promise<void>((res, rej) =>
                  imap.openBox("INBOX", true, (err) => err ? rej(err) : res())
                );
                return fetchHeaders(imap, inboxCap);
              } finally { imap.end(); }
            })
          : Promise.resolve([] as ParsedHeader[]),
        sentCap.length > 0
          ? connectImap(acc).then(async (imap) => {
              try {
                await new Promise<void>((res, rej) =>
                  imap.openBox(sentFolder, true, (err) => err ? rej(err) : res())
                );
                return await fetchHeaders(imap, sentCap);
              } catch (sentErr) {
                console.warn(`[email-sync] Failed to fetch sent headers for '${sentFolder}':`, sentErr);
                return [] as ParsedHeader[];
              } finally { imap.end(); }
            })
          : Promise.resolve([] as ParsedHeader[]),
      ]);
      return { inboxHeaders: inbox, sentHeaders: sent };
    });

    // Step: upsert metadata to DB (no body), collect new IDs
    // Uses batch queries instead of a per-message loop inside a transaction to avoid
    // interactive transaction timeout when syncing large mailboxes (e.g. Gmail initial sync).
    const insertedIds: string[] = await step.run("upsert-metadata", async () => {
      const allMessages = [
        ...inboxHeaders.map((m) => ({ ...m, folder: EmailFolder.INBOX })),
        ...sentHeaders.map((m) => ({ ...m, folder: EmailFolder.SENT })),
      ].filter((m) => !!m.rfcMessageId);

      if (allMessages.length === 0) {
        await prismadb.emailAccount.update({
          where: { id: accountId },
          data: {
            lastSyncedAt: new Date(),
            inboxLastUid: watermarkAfterFetch(inboxLast, inboxForwardCap, []),
            sentLastUid: watermarkAfterFetch(sentLast, sentForwardCap, []),
            inboxBackfillBefore: inboxOlderCap.length > 0 ? nextBackfillBefore(inboxOlderCap) : inboxBackfillStart > 1 ? 0 : account.inboxBackfillBefore,
            sentBackfillBefore: sentOlderCap.length > 0 ? nextBackfillBefore(sentOlderCap) : sentBackfillStart > 1 ? 0 : account.sentBackfillBefore,
          },
        });
        return [];
      }

      // 1. Find which rfcMessageIds already exist (one query)
      const rfcIds = allMessages.map((m) => m.rfcMessageId);
      const existing = await prismadb.email.findMany({
        where: { emailAccountId: accountId, rfcMessageId: { in: rfcIds } },
        select: { rfcMessageId: true },
      });
      const existingSet = new Set(existing.map((e) => e.rfcMessageId));

      // 2. Filter to truly new messages
      const newMessages = allMessages.filter((m) => !existingSet.has(m.rfcMessageId));

      // 3. Bulk-insert new messages (one query); skipDuplicates is safe because of
      //    @@unique([emailAccountId, rfcMessageId]) on the Email model.
      if (newMessages.length > 0) {
        await prismadb.email.createMany({
          data: newMessages.map((msg) => ({
            emailAccountId: accountId,
            userId: account.userId,
            rfcMessageId: msg.rfcMessageId,
            imapUid: msg.uid,
            folder: msg.folder,
            subject: msg.subject,
            fromName: msg.fromName,
            fromEmail: msg.fromEmail,
            toRecipients: msg.to,
            ccRecipients: msg.cc,
            sentAt: msg.sentAt,
          })),
          skipDuplicates: true,
        });

        // Invalidate Redis mailbox cache for owner and delegates so new mail appears immediately
        const delegateIds = await getDelegateUserIdsForAccount(accountId);
        const userIds = new Set<string>([account.userId, ...delegateIds]);
        await Promise.all(Array.from(userIds).map((uid) => invalidateMailboxCache(uid, accountId)));
      }

      // 4. Fetch IDs of newly inserted emails for fan-out (one query)
      const newIds =
        newMessages.length > 0
          ? await prismadb.email
              .findMany({
                where: { emailAccountId: accountId, rfcMessageId: { in: newMessages.map((m) => m.rfcMessageId) } },
                select: { id: true },
              })
              .then((rows) => rows.map((r) => r.id))
          : [];

      // 5. Update account watermarks (one query)
      await prismadb.emailAccount.update({
        where: { id: accountId },
        data: {
          lastSyncedAt: new Date(),
          inboxLastUid: watermarkAfterFetch(
            inboxLast,
            inboxForwardCap,
            inboxHeaders.map((message) => message.uid)
          ),
          sentLastUid: watermarkAfterFetch(
            sentLast,
            sentForwardCap,
            sentHeaders.map((message) => message.uid)
          ),
          inboxBackfillBefore:
            inboxOlderCap.length > 0
              ? nextBackfillBefore(inboxOlderCap)
              : inboxLast === 0 && inboxForwardCap.length > 0
                ? nextBackfillBefore(inboxForwardCap)
                : account.inboxBackfillBefore,
          sentBackfillBefore:
            sentOlderCap.length > 0
              ? nextBackfillBefore(sentOlderCap)
              : sentLast === 0 && sentForwardCap.length > 0
                ? nextBackfillBefore(sentForwardCap)
                : account.sentBackfillBefore,
        },
      });

      return newIds;
    });

    if (insertedIds.length > 0) {
      for (let i = 0; i < insertedIds.length; i += LINK_CRM_FANOUT_CHUNK) {
        const chunk = insertedIds.slice(i, i + LINK_CRM_FANOUT_CHUNK);
        await step.sendEvent(
          `fan-out-link-crm-${i}`,
          chunk.map((id) => ({
            name: "email/link-crm" as const,
            data: { emailId: id },
          }))
        );
      }
    }

    const moreRemaining =
      inboxUids.length > inboxForwardCap.length ||
      sentUids.length > sentForwardCap.length ||
      (inboxOlderUids?.length ?? 0) > inboxOlderCap.length ||
      (sentOlderUids?.length ?? 0) > sentOlderCap.length ||
      (inboxLast === 0 && inboxForwardCap.length > 0 && Math.min(...inboxForwardCap) > 1) ||
      (sentLast === 0 && sentForwardCap.length > 0 && Math.min(...sentForwardCap) > 1);

    if (moreRemaining) {
      await step.sendEvent("continue-mailbox-sync", {
        name: "email/sync-account",
        data: { accountId },
      });
    }

    return { synced: inboxHeaders.length + sentHeaders.length, newMessages: insertedIds.length };
  }
);
