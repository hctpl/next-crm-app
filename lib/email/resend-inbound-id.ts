import { resendReceivingIdFromRfc } from "@/lib/email/resend-message-id";

/** Resend receiving id for an inbound message (safe for client components). */
export function resendInboundEmailId(email: {
  resendReceivingId?: string | null;
  rfcMessageId: string;
}): string | null {
  return email.resendReceivingId?.trim() || resendReceivingIdFromRfc(email.rfcMessageId);
}