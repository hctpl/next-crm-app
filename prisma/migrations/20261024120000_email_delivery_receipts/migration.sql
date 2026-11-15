ALTER TABLE "EmailAccount" ADD COLUMN "inboxBackfillBefore" INTEGER;
ALTER TABLE "EmailAccount" ADD COLUMN "sentBackfillBefore" INTEGER;

ALTER TABLE "Email" ADD COLUMN "resendReceivingId" TEXT;
CREATE INDEX "Email_resendReceivingId_idx" ON "Email"("resendReceivingId");

CREATE TYPE "EmailInboundStatus" AS ENUM ('pending', 'stored', 'skipped', 'failed');

CREATE TABLE "EmailInboundReceipt" (
    "id" UUID NOT NULL,
    "resendEmailId" TEXT NOT NULL,
    "toAddresses" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "ccAddresses" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bccAddresses" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "receivedFor" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "EmailInboundStatus" NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailInboundReceipt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "EmailInboundReceipt_resendEmailId_key" ON "EmailInboundReceipt"("resendEmailId");
CREATE INDEX "EmailInboundReceipt_status_updatedAt_idx" ON "EmailInboundReceipt"("status", "updatedAt");
