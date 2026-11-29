-- Store AppLink's opaque subscriber id exactly as returned by OTP verify.
ALTER TABLE "SubscriptionState"
  ADD COLUMN "subscriberId" TEXT;

CREATE UNIQUE INDEX "SubscriptionState_subscriberId_key"
  ON "SubscriptionState"("subscriberId");
