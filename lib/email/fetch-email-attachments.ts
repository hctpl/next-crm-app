import "server-only";

import { parseEmailAttachments } from "@/lib/email/attachment-types";
import { fetchAndPersistResendInboundAttachments } from "@/lib/email/resend-receiving-attachments";
import { resendInboundEmailId } from "@/lib/email/resend-inbound-id";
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

  const resendId = resendInboundEmailId(email);
  if (!resendId) return false;

  const stored = await fetchAndPersistResendInboundAttachments(resendId);
  if (stored.length === 0) return false;

  await prismadb.email.update({
    where: { id: emailId },
    data: { attachments: stored },
  });
  return true;
}