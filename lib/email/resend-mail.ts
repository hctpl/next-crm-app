import resendHelper from "@/lib/resend";
import { getOrgEmailDomain } from "@/lib/org-work-email";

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

function emailDomain(addr: string): string | null {
  const at = addr.lastIndexOf("@");
  if (at <= 0 || at === addr.length - 1) return null;
  return addr.slice(at + 1).trim().toLowerCase();
}

/** Domains allowed as Resend From without falling back to RESEND_FROM_EMAIL. */
function resendVerifiedSendingDomains(): Set<string> {
  const fromEnv = (process.env.RESEND_VERIFIED_DOMAINS ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
  const envFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const envDomain = envFrom ? emailDomain(envFrom) : null;
  if (envDomain) fromEnv.push(envDomain);
  const orgDomain = getOrgEmailDomain();
  if (orgDomain && orgDomain !== "example.com") fromEnv.push(orgDomain);
  return new Set(fromEnv);
}

/**
 * When the mailbox domain is not verified in Resend, uses RESEND_FROM_EMAIL as From
 * and keeps the mailbox on Reply-To so replies still reach the right inbox.
 */
export function resolveResendFromIdentity(mailboxFrom: string): {
  fromEmail: string;
  replyTo?: string;
} {
  const envFrom = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  const mailbox = mailboxFrom.includes("@") ? mailboxFrom.trim() : "";

  if (!mailbox) {
    if (!envFrom) {
      throw new Error(
        "From address is required. Set the mailbox email or RESEND_FROM_EMAIL in your environment."
      );
    }
    return { fromEmail: envFrom };
  }

  const domain = emailDomain(mailbox);
  const verified = resendVerifiedSendingDomains();
  if (domain && verified.size > 0 && !verified.has(domain) && envFrom) {
    return { fromEmail: envFrom, replyTo: mailbox };
  }

  return { fromEmail: mailbox };
}

export function formatResendFromAddress(payload: {
  fromEmail: string;
  fromName?: string | null;
  label?: string;
}): string {
  const { fromEmail } = resolveResendFromIdentity(payload.fromEmail);
  const display = payload.fromName?.trim() || payload.label?.trim();
  return display ? `${display} <${fromEmail}>` : fromEmail;
}

export async function sendMailViaResend(payload: ResendSendPayload) {
  const resend = await resendHelper();
  const identity = resolveResendFromIdentity(payload.fromEmail);
  const from = formatResendFromAddress({
    fromEmail: identity.fromEmail,
    fromName: payload.fromName,
    label: payload.label,
  });

  const headers: Record<string, string> = {};
  const inReplyTo = formatRfcMessageIdHeader(payload.inReplyTo);
  const references = formatRfcMessageIdHeader(payload.references);
  if (inReplyTo) headers["In-Reply-To"] = inReplyTo;
  if (references) headers["References"] = references;

  const replyTo =
    payload.replyTo?.trim() || identity.replyTo?.trim() || payload.fromEmail.trim();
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
