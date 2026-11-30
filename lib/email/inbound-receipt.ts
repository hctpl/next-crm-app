import { EmailInboundStatus } from "@prisma/client";
import { prismadb } from "@/lib/prisma";

export type InboundAddressMeta = {
  to?: string[];
  cc?: string[];
  bcc?: string[];
  received_for?: string[];
};

/** Remember a received Resend id before any worker runs. A second call does not mark a stored message pending again. */
export async function rememberInboundEmail(resendEmailId: string, meta?: InboundAddressMeta) {
  const addresses = {
    ...(meta?.to?.length ? { toAddresses: meta.to } : {}),
    ...(meta?.cc?.length ? { ccAddresses: meta.cc } : {}),
    ...(meta?.bcc?.length ? { bccAddresses: meta.bcc } : {}),
    ...(meta?.received_for?.length ? { receivedFor: meta.received_for } : {}),
  };
  try {
    await prismadb.emailInboundReceipt.upsert({
      where: { resendEmailId },
      create: {
        resendEmailId,
        toAddresses: meta?.to ?? [],
        ccAddresses: meta?.cc ?? [],
        bccAddresses: meta?.bcc ?? [],
        receivedFor: meta?.received_for ?? [],
        status: EmailInboundStatus.pending,
      },
      update: addresses,
    });
  } catch (error) {
    // Table/migration may not be applied yet — receiving must still work.
    console.warn("[inbound-receipt] remember skipped:", error);
  }
}

export async function markInboundResult(
  resendEmailId: string,
  status: "stored" | "skipped" | "failed",
  lastError?: string
) {
  const mapped =
    status === "stored"
      ? EmailInboundStatus.stored
      : status === "skipped"
        ? EmailInboundStatus.skipped
        : EmailInboundStatus.failed;
  try {
    await prismadb.emailInboundReceipt.update({
      where: { resendEmailId },
      data: {
        status: mapped,
        attempts: { increment: 1 },
        lastError: lastError ? lastError.slice(0, 500) : null,
      },
    });
  } catch {
    // The webhook row is created first. A retry from an older event can arrive without one.
  }
}
