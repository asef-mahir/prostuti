import { prisma } from "../prisma.js";

export const OTP_CHALLENGE_TTL_SECONDS = 5 * 60;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_REQUEST_WINDOW_SECONDS = 10 * 60;
export const OTP_MAX_REQUESTS_PER_WINDOW = 3;

/**
 * Keeps the AppLink `referenceNo` on the server. The browser only receives the
 * opaque challenge id, and the id is bound to the phone number it was issued for.
 */
export async function createOtpChallenge({
  phoneE164,
  referenceNo,
  terms = null,
  consentedAt = null,
  now = new Date(),
}) {
  const windowStart = new Date(now.getTime() - OTP_REQUEST_WINDOW_SECONDS * 1000);

  const recentRequests = await prisma.otpChallenge.count({
    where: { phoneE164, createdAt: { gte: windowStart } },
  });

  if (recentRequests >= OTP_MAX_REQUESTS_PER_WINDOW) {
    return { limited: true, id: null };
  }

  // Housekeeping only; keep rows long enough for the rate-limit window.
  await prisma.otpChallenge.deleteMany({
    where: { expiresAt: { lt: new Date(now.getTime() - 60 * 60 * 1000) } },
  });

  const challenge = await prisma.otpChallenge.create({
    data: {
      phoneE164,
      referenceNo,
      consentAt: consentedAt,
      disclosedPriceBdt: terms?.priceBdt ?? null,
      disclosedFrequency: terms?.frequency ?? null,
      expiresAt: new Date(now.getTime() + OTP_CHALLENGE_TTL_SECONDS * 1000),
    },
    select: { id: true },
  });

  return { limited: false, id: challenge.id };
}

export async function getOtpChallenge(id, now = new Date()) {
  if (typeof id !== "string" || id.length === 0) return null;

  const challenge = await prisma.otpChallenge.findUnique({ where: { id } });
  if (!challenge) return null;
  if (challenge.expiresAt.getTime() <= now.getTime()) return null;

  return challenge;
}

export async function recordFailedOtpAttempt(id) {
  const updated = await prisma.otpChallenge.update({
    where: { id },
    data: { attempts: { increment: 1 } },
    select: { attempts: true },
  });

  if (updated.attempts >= OTP_MAX_ATTEMPTS) {
    await deleteOtpChallenge(id);
  }

  return updated.attempts;
}

export async function deleteOtpChallenge(id) {
  try {
    await prisma.otpChallenge.delete({ where: { id } });
  } catch {
    // Already consumed or expired; nothing to do.
  }
}
