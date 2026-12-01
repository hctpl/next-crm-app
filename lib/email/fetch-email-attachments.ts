import { parseEmailAttachments } from "@/lib/email/attachment-types";
import { fetchAndPersistResendInboundAttachments } from "@/lib/email/resend-receiving-attachments";
import { resendReceivingIdFromRfc } from "@/lib/email/resend-message-id";
import { prismadb } from "@/lib/prisma";

/** Load inbound attachments from Resend receiving API and persist when missing. */
export async function fetchAndPersistEmailAttachments(emailId: string): Promise<boolean> {
  const email = await prismadb.email.findUnique({
    where: { id: emailId },
    select: {
      id: true,
      attachments: true,
      resendReceivingId: true,
      rfcMessageId: true,
    },
  });
  if (!email) return false;

  if (parseEmailAttachments(email.attachments).length > 0) return true;

  const resendId =
    email.resendReceivingId?.trim() || resendReceivingIdFromRfc(email.rfcMessageId);
  if (!resendId) return false;

  const stored = await fetchAndPersistResendInboundAttachments(resendId);
  if (stored.length === 0) return false;

  await prismadb.email.update({
    where: { id: emailId },
    data: { attachments: stored },
  });
  return true;
}

export function resendInboundEmailId(email: {
  resendReceivingId?: string | null;
  rfcMessageId: string;
}): string | null {
  return email.resendReceivingId?.trim() || resendReceivingIdFromRfc(email.rfcMessageId);
}