import resendHelper from "@/lib/resend";

export type ResendSendPayload = {
  fromEmail: string;
  fromName?: string | null;
  label?: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  inReplyTo?: string;
  references?: string;
  attachments?: Array<{ filename: string; content: Buffer; contentType?: string }>;
};

/** RFC 5322 message ids must be wrapped in angle brackets or some providers drop the reply. */
export function formatRfcMessageIdHeader(value?: string | null): string | undefined {
  const bare = value?.trim().replace(/^<|>$/g, "");
  if (!bare) return undefined;
  return `<${bare}>`;
}

function isRetryableSendError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /429|rate limit|timeout|temporar|network|fetch failed|5\d\d|ECONN|ETIMEDOUT/i.test(message);
}

export function formatResendFromAddress(payload: {
  fromEmail: string;
  fromName?: string | null;
  label?: string;
}): string {
  const envFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const email =
    payload.fromEmail.includes("@") ? payload.fromEmail.trim() : envFrom ?? "";
  if (!email) {
    throw new Error(
      "From address is required. Set the mailbox email or RESEND_FROM_EMAIL in your environment."
    );
  }
  const display = payload.fromName?.trim() || payload.label?.trim();
  return display ? `${display} <${email}>` : email;
}

export async function sendMailViaResend(payload: ResendSendPayload) {
  const resend = await resendHelper();
  const from = formatResendFromAddress({
    fromEmail: payload.fromEmail,
    fromName: payload.fromName,
    label: payload.label,
  });

  const headers: Record<string, string> = {};
  const inReplyTo = formatRfcMessageIdHeader(payload.inReplyTo);
  const references = formatRfcMessageIdHeader(payload.references);
  if (inReplyTo) headers["In-Reply-To"] = inReplyTo;
  if (references) headers["References"] = references;

  const replyTo = payload.replyTo?.trim() || payload.fromEmail.trim();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const result = await resend.emails.send({
        from,
        to: payload.to,
        cc: payload.cc?.length ? payload.cc : undefined,
        bcc: payload.bcc?.length ? payload.bcc : undefined,
        subject: payload.subject,
        text: payload.text || undefined,
        html: payload.html || undefined,
        replyTo: replyTo.includes("@") ? replyTo : undefined,
        headers: Object.keys(headers).length ? headers : undefined,
        attachments: payload.attachments?.map((a) => ({
          filename: a.filename,
          content: a.content,
          content_type: a.contentType,
        })),
      });

      if (result.error) {
        const raw = result.error.message ?? "Resend failed to send email";
        if (/domain.*not verified|verified domain/i.test(raw)) {
          throw new Error(
            "Resend rejected the send: the From domain is not verified for your API key. In Resend → Domains, verify the domain used as the mailbox From address (or set RESEND_FROM_EMAIL to a verified sender)."
          );
        }
        throw new Error(raw);
      }
      return result.data;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Resend failed to send email");
      if (!isRetryableSendError(lastError) || attempt === 2) throw lastError;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }

  throw lastError ?? new Error("Resend failed to send email");
}
