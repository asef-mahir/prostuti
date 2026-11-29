-- AlterTable
ALTER TABLE "OtpChallenge"
  ADD COLUMN "consentAt" TIMESTAMP(3),
  ADD COLUMN "disclosedPriceBdt" TEXT,
  ADD COLUMN "disclosedFrequency" TEXT;

-- CreateTable
CREATE TABLE "SubscriptionState" (
    "id" TEXT NOT NULL,
    "phoneE164" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "frequency" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionState_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionState_phoneE164_key" ON "SubscriptionState"("phoneE164");
