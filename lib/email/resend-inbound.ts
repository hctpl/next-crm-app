import { EmailFolder, EmailSendProvider } from "@prisma/client";
import { prismadb } from "@/lib/prisma";
import { getResendApiKey } from "@/lib/resend";
import { getOrgEmailDomain } from "@/lib/org-work-email";
import { inngest } from "@/inngest/client";
import { parseEmailAttachments } from "@/lib/email/attachment-types";
import { invalidateMailboxCache } from "@/lib/email/mailbox-cache";
import { getDelegateUserIdsForAccount } from "@/lib/email/delegate-storage";
import { revalidatePath } from "next/cache";
import { resendApiHeaders } from "@/lib/email/resend-http";

export type ResendReceivedEmail = {
  id: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string | null;
  html?: string | null;
  text?: string | null;
  created_at?: string;
  message_id?: string | null;
  received_for?: string[];
};

export function normalizeEmailAddress(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim().replace(/\s*\([^)]*\)\s*$/, "");
  const angle = trimmed.match(/<([^>]+)>/);
  return (angle?.[1] ?? trimmed).toLowerCase();
}

/** user+tag@domain and user@domain are the same mailbox for delivery. */
export function expandAddressAliases(addresses: string[]): string[] {
  const set = new Set<string>();
  for (const raw of addresses) {
    const email = normalizeEmailAddress(raw);
    if (!email.includes("@")) continue;
    set.add(email);
    set.add(email.replace(/\+[^@]*@/, "@"));

    const at = email.lastIndexOf("@");
    const local = email.slice(0, at);
    const domain = email.slice(at + 1);
    // Resend Receiving often uses inbound.example.com while CRM mailboxes are user@example.com.
    if (domain.startsWith("inbound.")) {
      const rootDomain = domain.slice("inbound.".length);
      const rootAddr = `${local}@${rootDomain}`;
      set.add(rootAddr);
      set.add(rootAddr.replace(/\+[^@]*@/, "@"));
    }
  }
  return Array.from(set);
}

export function parseFromField(from?: string | null): { fromName: string | null; fromEmail: string | null } {
  if (!from || typeof from !== "string") {
    return { fromName: null, fromEmail: null };
  }
  const trimmed = from.trim();
  const angle = trimmed.match(/^(.*?)<\s*([^>]+)\s*>$/);
  if (angle) {
    const name = angle[1].replace(/^["']|["']$/g, "").trim();
    return { fromName: name || null, fromEmail: angle[2].trim() };
  }
  if (trimmed.includes("@")) {
    return { fromName: null, fromEmail: trimmed };
  }
  return { fromName: trimmed || null, fromEmail: null };
}

export function toRecipientJson(addresses: string[] | undefined) {
  return (addresses ?? []).map((addr) => {
    const email = normalizeEmailAddress(addr);
    const parsed = parseFromField(addr);
    return { email: parsed.fromEmail ?? email, name: parsed.fromName ?? undefined };
  });
}

export async function fetchResendReceivedEmail(emailId: string): Promise<ResendReceivedEmail> {
  const apiKey = await getResendApiKey();
  if (!apiKey) {
    throw new Error(
      "RESEND_API_KEY is not set. Add it in Vercel Environment Variables or .env.local."
    );
  }
  const res = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`, {
    headers: resendApiHeaders(apiKey),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Resend receiving API ${res.status}: ${detail}`);
  }
  const json = (await res.json()) as ResendReceivedEmail & { id?: string };
  return { ...json, id: json.id ?? emailId };
}

/** All addresses this inbound message was delivered to (Resend To + received_for). */
export function collectInboundRecipientAddresses(
  payload: ResendReceivedEmail,
  webhookMeta?: {
    to?: string[];
    received_for?: string[];
    cc?: string[];
    bcc?: string[];
  }
): string[] {
  const set = new Set<string>();
  for (const list of [
    payload.received_for,
    webhookMeta?.received_for,
    payload.to,
    webhookMeta?.to,
    payload.cc,
    webhookMeta?.cc,
    payload.bcc,
    webhookMeta?.bcc,
  ]) {
    for (const addr of list ?? []) {
      set.add(normalizeEmailAddress(addr));
    }
  }
  return Array.from(set);
}

type ResendMailboxMatch = {
  id: string;
  userId: string;
  username: string;
  matchedAddress: string;
};

/**
 * Map inbound recipients to CRM mailboxes. Each employee mailbox uses
 * EmailAccount.username = work email (e.g. dhoni@vensailabs.in).
 */
export async function findResendMailboxesForRecipients(
  recipientAddresses: string[]
): Promise<ResendMailboxMatch[]> {
  if (recipientAddresses.length === 0) return [];

  const wantedList = expandAddressAliases(recipientAddresses);
  const wanted = new Set(wantedList);
  const accountSelect = {
    id: true,
    userId: true,
    username: true,
    user: { select: { workEmail: true, email: true } },
  } as const;

  // Match only the addresses on this message. Loading every mailbox made
  // inbound slower each time a new mailbox was created.
  let accounts = await prismadb.emailAccount.findMany({
    where: {
      isActive: true,
      OR: [
        { username: { in: wantedList, mode: "insensitive" } },
        { user: { workEmail: { in: wantedList, mode: "insensitive" } } },
        { user: { email: { in: wantedList, mode: "insensitive" } } },
      ],
    },
    select: accountSelect,
  });

  const orgDomain = getOrgEmailDomain().toLowerCase();
  const orgSuffix = `@${orgDomain}`;

  if (accounts.length === 0 && wantedList.some((addr) => addr.endsWith(orgSuffix))) {
    accounts = await prismadb.emailAccount.findMany({
      where: {
        isActive: true,
        OR: [
          { username: { startsWith: "ceo@", mode: "insensitive" } },
          { username: { startsWith: "admin@", mode: "insensitive" } },
        ],
      },
      select: accountSelect,
      take: 5,
    });
    if (accounts.length === 0) {
      const anyAccount = await prismadb.emailAccount.findFirst({
        where: { isActive: true },
        select: accountSelect,
        orderBy: { createdAt: "asc" },
      });
      accounts = anyAccount ? [anyAccount] : [];
    }
  }

  const matches: ResendMailboxMatch[] = [];
  const seenAccountIds = new Set<string>();

  for (const account of accounts) {
    const mailboxAddresses = expandAddressAliases(
      [account.username, account.user?.workEmail, account.user?.email].filter(
        (value): value is string => Boolean(value)
      )
    );

    for (const addr of mailboxAddresses) {
      if (wanted.has(addr) && !seenAccountIds.has(account.id)) {
        seenAccountIds.add(account.id);
        matches.push({
          id: account.id,
          userId: account.userId,
          username: account.username,
          matchedAddress: addr,
        });
        break;
      }
    }
  }

  // Fallback: If no direct recipient matched, but at least one recipient address is on vensailabs.in
  // or company domain, route to the primary admin/CEO mailbox so the message is never dropped.
  if (matches.length === 0 && accounts.length > 0) {
    const hasCompanyDomainRecipient = Array.from(wanted).some((addr) => addr.endsWith(orgSuffix));
    if (hasCompanyDomainRecipient) {
      const fallbackAccount =
        accounts.find((a) =>
          a.username.toLowerCase().startsWith("ceo@") ||
          a.username.toLowerCase().startsWith("admin@")
        ) || accounts[0];
      if (fallbackAccount) {
        matches.push({
          id: fallbackAccount.id,
          userId: fallbackAccount.userId,
          username: fallbackAccount.username,
          matchedAddress: fallbackAccount.username,
        });
      }
    }
  }

  return matches;
}

async function storeInboundForMailbox(
  payload: ResendReceivedEmail,
  account: ResendMailboxMatch
): Promise<{ stored: boolean; emailId?: string; reason?: string }> {
  const rfcMessageId = (
    payload.message_id?.trim() || `resend-inbound-${payload.id}`
  ).replace(/^<|>$/g, "");
  const { fromName, fromEmail } = parseFromField(payload.from);
  const sentAt = payload.created_at ? new Date(payload.created_at) : new Date();

  const existing = await prismadb.email.findUnique({
    where: {
      emailAccountId_rfcMessageId: {
        emailAccountId: account.id,
        rfcMessageId,
      },
    },
    select: { id: true },
  });

  if (existing) {
    const current = await prismadb.email.findUnique({
      where: { id: existing.id },
      select: { bodyText: true, bodyHtml: true, resendReceivingId: true, attachments: true },
    });
    const fillBody = Boolean(current && !current.bodyText && !current.bodyHtml && (payload.text || payload.html));
    const needsAttachments =
      current && parseEmailAttachments(current.attachments).length === 0;
    if (fillBody || !current?.resendReceivingId) {
      await prismadb.email.update({
        where: { id: existing.id },
        data: {
          ...(fillBody ? { bodyText: payload.text ?? null, bodyHtml: payload.html ?? null } : {}),
          resendReceivingId: current?.resendReceivingId || payload.id,
        },
      });
      if (fillBody) await invalidateMailboxCache(account.userId, account.id);
    }
    if (needsAttachments) {
      const resendEmailId = current?.resendReceivingId || payload.id;
      void inngest
        .send({
          name: "email/resend-attachments",
          data: { emailId: existing.id, resendEmailId },
        })
        .catch(() => {});
    }
    await prismadb.emailAccount.update({
      where: { id: account.id },
      data: { lastSyncedAt: new Date() },
    });
    return { stored: false, reason: "duplicate", emailId: existing.id };
  }

  const created = await prismadb.email.create({
    data: {
      emailAccountId: account.id,
      userId: account.userId,
      rfcMessageId,
      resendReceivingId: payload.id,
      folder: EmailFolder.INBOX,
      subject: payload.subject ?? null,
      fromName,
      fromEmail,
      toRecipients: toRecipientJson(payload.to),
      ccRecipients: toRecipientJson(payload.cc),
      bccRecipients: toRecipientJson(payload.bcc),
      bodyText: payload.text ?? null,
      bodyHtml: payload.html ?? null,
      attachments: [],
      sentAt,
      isRead: false,
    },
    select: { id: true },
  });

  await prismadb.emailAccount.update({
    where: { id: account.id },
    data: { lastSyncedAt: new Date() },
  });

  const delegateIds = await getDelegateUserIdsForAccount(account.id);
  const userIds = new Set<string>([account.userId, ...delegateIds]);
  await Promise.all(Array.from(userIds).map((uid) => invalidateMailboxCache(uid, account.id)));

  revalidatePath("/[locale]/(routes)/emails", "page");
  revalidatePath("/emails");

  await inngest.send({ name: "email/link-crm", data: { emailId: created.id } }).catch(() => {});
  void inngest
    .send({
      name: "email/resend-attachments",
      data: { emailId: created.id, resendEmailId: payload.id },
    })
    .catch(() => {});

  return { stored: true, emailId: created.id };
}

/** Ingest one Resend inbound message into every matching employee inbox. */
export async function ingestResendInboundEmail(
  resendEmailId: string,
  webhookMeta?: { to?: string[]; cc?: string[]; bcc?: string[]; received_for?: string[] }
) {
  const payload = await fetchResendReceivedEmail(resendEmailId);
  const recipients = collectInboundRecipientAddresses(payload, webhookMeta);
  const mailboxes = await findResendMailboxesForRecipients(recipients);

  if (mailboxes.length === 0) {
    console.warn("[resend-inbound] No mailbox for recipients:", recipients);
    return {
      stored: false,
      reason: "no_matching_mailbox" as const,
      recipients,
    };
  }

  const results: Array<{
    accountId: string;
    mailbox: string;
    stored: boolean;
    emailId?: string;
  }> = [];

  for (const mailbox of mailboxes) {
    const result = await storeInboundForMailbox(payload, mailbox);
    results.push({
      accountId: mailbox.id,
      mailbox: mailbox.matchedAddress,
      stored: result.stored,
      emailId: result.emailId,
    });
  }

  return {
    stored: results.some((r) => r.stored),
    mailboxes: results,
    recipients,
  };
}

export function getResendInboundWebhookUrl(): string {
  const base =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.BETTER_AUTH_URL?.trim() ||
    "http://localhost:3000";
  const path = `${base.replace(/\/$/, "")}/api/webhooks/resend/inbound`;
  const bypass =
    process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() ||
    process.env.CRM_WEBHOOK_PROTECTION_BYPASS?.trim();
  if (!bypass) return path;
  const url = new URL(path);
  url.searchParams.set("x-vercel-protection-bypass", bypass);
  return url.toString();
}

/**
 * Polling / on-demand sync for Resend inbound emails:
 * Fetches recent received messages from Resend API (GET /emails/receiving),
 * checks for any that are missing from PostgreSQL, and ingests them.
 */
export async function syncResendInbound(
  targetAccountId?: string
): Promise<{ synced: number; newMessages: number }> {
  const apiKey = await getResendApiKey();
  if (!apiKey) return { synced: 0, newMessages: 0 };

  let res: Response;
  try {
    res = await fetch("https://api.resend.com/emails/receiving", {
      headers: resendApiHeaders(apiKey),
      cache: "no-store",
    });
  } catch (err) {
    console.error("[resend-inbound] Failed to connect to Resend receiving API:", err);
    return { synced: 0, newMessages: 0 };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.warn("[resend-inbound] List receiving emails failed:", res.status, errText);
    return { synced: 0, newMessages: 0 };
  }

  const json = (await res.json()) as {
    data?: Array<{
      id: string;
      to?: string[];
      from?: string;
      subject?: string | null;
      created_at?: string;
      message_id?: string | null;
      cc?: string[];
      bcc?: string[];
      received_for?: string[];
    }>;
  };

  const items = json.data ?? [];
  if (items.length === 0) return { synced: 0, newMessages: 0 };

  const rfcIdsToCheck = items.flatMap((item) => {
    const ids: string[] = [`resend-inbound-${item.id}`];
    if (item.message_id?.trim()) {
      ids.push(item.message_id.trim().replace(/^<|>$/g, ""));
    }
    return ids;
  });

  const existingEmails = await prismadb.email.findMany({
    where: {
      ...(targetAccountId ? { emailAccountId: targetAccountId } : {}),
      rfcMessageId: { in: rfcIdsToCheck },
    },
    select: { rfcMessageId: true, emailAccountId: true },
  });

  const existingSet = new Set(
    existingEmails.map((e) => `${e.emailAccountId}:${e.rfcMessageId}`)
  );

  let newMessagesCount = 0;
  const mailboxCache = new Map<string, ResendMailboxMatch[]>();

  for (const item of items) {
    const cleanRfc = (item.message_id?.trim() || `resend-inbound-${item.id}`).replace(/^<|>$/g, "");
    const fallbackRfc = `resend-inbound-${item.id}`;
    if (
      targetAccountId &&
      (existingSet.has(`${targetAccountId}:${cleanRfc}`) ||
        existingSet.has(`${targetAccountId}:${fallbackRfc}`))
    ) {
      continue;
    }

    const addresses = collectInboundRecipientAddresses({
      id: item.id,
      from: item.from ?? "",
      to: item.to ?? [],
      cc: item.cc,
      bcc: item.bcc,
      received_for: item.received_for,
    });
    const cacheKey = [...addresses].sort().join("|");
    let mailboxes = mailboxCache.get(cacheKey);
    if (!mailboxes) {
      mailboxes = await findResendMailboxesForRecipients(addresses);
      mailboxCache.set(cacheKey, mailboxes);
    }

    if (mailboxes.length === 0) continue;

    if (targetAccountId && !mailboxes.some((mailbox) => mailbox.id === targetAccountId)) {
      continue;
    }

    const alreadyStored = !targetAccountId && mailboxes.every(
      (mailbox) =>
        existingSet.has(`${mailbox.id}:${cleanRfc}`) ||
        existingSet.has(`${mailbox.id}:${fallbackRfc}`)
    );
    if (alreadyStored) continue;

    try {
      const result = await ingestResendInboundEmail(item.id, {
        to: item.to,
        cc: item.cc,
        bcc: item.bcc,
        received_for: item.received_for,
      });
      if (targetAccountId) {
        const storedForTarget = result.mailboxes?.some(
          (row) => row.accountId === targetAccountId && row.stored
        );
        if (storedForTarget) newMessagesCount++;
      } else if (result.stored) {
        newMessagesCount++;
      }
    } catch (err) {
      console.error(`[resend-inbound] Failed to ingest email ${item.id}:`, err);
    }
  }

  return { synced: items.length, newMessages: newMessagesCount };
}
