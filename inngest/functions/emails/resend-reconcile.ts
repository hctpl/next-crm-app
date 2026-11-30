import { EmailInboundStatus } from "@prisma/client";
import { inngest } from "@/inngest/client";
import { markInboundResult, rememberInboundEmail } from "@/lib/email/inbound-receipt";
import { ingestResendInboundEmail } from "@/lib/email/resend-inbound";
import { listResendReceivedEmails } from "@/lib/email/resend-receiving-list";
import { prismadb } from "@/lib/prisma";

/** Pull mail Resend already accepted, then retry anything still pending. */
export const emailResendReconcile = inngest.createFunction(
  {
    id: "email-resend-reconcile",
    name: "Email: Resend reconcile",
    triggers: [{ cron: "*/5 * * * *" }],
  },
  async () => {
    let after: string | undefined;
    for (let page = 0; page < 3; page += 1) {
      let listed: Awaited<ReturnType<typeof listResendReceivedEmails>>;
      try {
        listed = await listResendReceivedEmails(after);
      } catch (error) {
        console.warn("[resend-reconcile] list failed:", error);
        break;
      }
      for (const item of listed.items) {
        if (!item.id) continue;
        await rememberInboundEmail(item.id, { to: item.to, cc: item.cc, bcc: item.bcc });
      }
      const last = listed.items[listed.items.length - 1]?.id;
      if (!listed.hasMore || !last) break;
      after = last;
    }

    const due = await prismadb.emailInboundReceipt.findMany({
      where: {
        status: { in: [EmailInboundStatus.pending, EmailInboundStatus.failed, EmailInboundStatus.skipped] },
        attempts: { lt: 8 },
      },
      orderBy: { updatedAt: "asc" },
      take: 25,
    });

    let stored = 0;
    for (const row of due) {
      try {
        const result = await ingestResendInboundEmail(row.resendEmailId, {
          to: row.toAddresses,
          cc: row.ccAddresses,
          bcc: row.bccAddresses,
          received_for: row.receivedFor,
        });
        const skipped = "reason" in result && result.reason === "no_matching_mailbox";
        await markInboundResult(
          row.resendEmailId,
          skipped ? "skipped" : "stored",
          skipped ? `No mailbox for ${result.recipients.join(", ")}` : undefined
        );
        if (!skipped) stored += 1;
      } catch (error) {
        await markInboundResult(
          row.resendEmailId,
          "failed",
          error instanceof Error ? error.message : "Inbound ingest failed"
        );
      }
    }

    return { checked: due.length, stored };
  }
);
