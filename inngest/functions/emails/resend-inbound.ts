import { inngest } from "@/inngest/client";
import { markInboundResult } from "@/lib/email/inbound-receipt";
import { ingestResendInboundEmail } from "@/lib/email/resend-inbound";

export const emailResendInbound = inngest.createFunction(
  {
    id: "email-resend-inbound",
    name: "Email: Resend Inbound",
    concurrency: { limit: 10 },
    retries: 4,
    triggers: [{ event: "email/resend-inbound" }],
  },
  async ({ event, step }) => {
    const { resendEmailId, to, cc, bcc, received_for } = event.data as {
      resendEmailId: string;
      to?: string[];
      cc?: string[];
      bcc?: string[];
      received_for?: string[];
    };

    return step.run("ingest-inbound", async () => {
      try {
        const result = await ingestResendInboundEmail(resendEmailId, { to, cc, bcc, received_for });
        const skipped = "reason" in result && result.reason === "no_matching_mailbox";
        await markInboundResult(
          resendEmailId,
          skipped ? "skipped" : "stored",
          skipped ? `No mailbox for ${result.recipients.join(", ")}` : undefined
        );
        return result;
      } catch (error) {
        await markInboundResult(
          resendEmailId,
          "failed",
          error instanceof Error ? error.message : "Inbound ingest failed"
        );
        throw error;
      }
    });
  }
);
