import { getApplinkOtpAdapter, getAuthMode } from "../../../../../lib/applink/index.js";
import {
  OTP_MAX_ATTEMPTS,
  deleteOtpChallenge,
  getOtpChallenge,
  recordFailedOtpAttempt,
} from "../../../../../lib/applink/challenges.js";
import { clearOtpChallengeCookie, readOtpChallengeId } from "../../../../../lib/auth/otp-cookie.js";
import { createSessionCookie, createSessionToken } from "../../../../../lib/auth/session.js";
import { isSixDigitCode, mockAuthIsAvailable, normalizePhoneE164, readJsonObject } from "../../../../../lib/auth/validation.js";
import { prisma } from "../../../../../lib/prisma.js";

const NO_STORE = { "Cache-Control": "no-store" };

function verifyFailure(result, mode, headers) {
  if (mode === "mock") {
    return Response.json({ error: "The mock OTP is incorrect." }, { status: 401, headers });
  }

  if (result.statusCode === "E1850") {
    return Response.json({ error: "The code is incorrect." }, { status: 401, headers });
  }

  if (result.statusCode === "E1851") {
    return Response.json(
      { error: "The code expired. Request a new one." },
      { status: 401, headers },
    );
  }

  if (result.statusCode === "E1855") {
    return Response.json({ error: "Request a new code." }, { status: 401, headers });
  }

  return Response.json(
    { error: "OTP verification failed." },
    { status: 502, headers },
  );
}

export async function POST(request) {
  const mode = getAuthMode();

  if (mode === "mock" && !mockAuthIsAvailable()) {
    return Response.json(
      { error: "Mock OTP is available only in development." },
      { status: 503, headers: NO_STORE },
    );
  }

  const body = await readJsonObject(request);
  const phoneE164 = normalizePhoneE164(body?.phoneE164);
  if (!phoneE164 || !isSixDigitCode(body?.code)) {
    return Response.json(
      { error: "A valid phone number and six-digit code are required." },
      { status: 400, headers: NO_STORE },
    );
  }

  let challengeId = null;
  let referenceNo;

  if (mode === "applink") {
    challengeId = readOtpChallengeId(request);
    const challenge = await getOtpChallenge(challengeId);

    if (!challenge || challenge.phoneE164 !== phoneE164) {
      const headers = new Headers(NO_STORE);
      headers.append("Set-Cookie", clearOtpChallengeCookie());
      return Response.json({ error: "Request a new code." }, { status: 401, headers });
    }

    referenceNo = challenge.referenceNo;
  }

  try {
    const result = await getApplinkOtpAdapter().verifyOtp({
      phoneE164,
      code: body.code,
      referenceNo,
    });

    if (!result.verified) {
      const headers = new Headers(NO_STORE);

      if (mode === "applink" && challengeId) {
        const attempts = await recordFailedOtpAttempt(challengeId);
        if (attempts >= OTP_MAX_ATTEMPTS) {
          headers.append("Set-Cookie", clearOtpChallengeCookie());
        }
      }

      return verifyFailure(result, mode, headers);
    }

    const user = await prisma.user.upsert({
      where: { phoneE164 },
      update: { lastLoginAt: new Date() },
      create: { phoneE164, lastLoginAt: new Date() },
      select: { id: true },
    });
    const token = createSessionToken(user.id);

    const headers = new Headers(NO_STORE);
    headers.append("Set-Cookie", createSessionCookie(token));

    if (mode === "applink" && challengeId) {
      await deleteOtpChallenge(challengeId);
      headers.append("Set-Cookie", clearOtpChallengeCookie());
    }

    return Response.json({ authenticated: true, mode }, { headers });
  } catch {
    return Response.json(
      { error: "OTP verification is unavailable." },
      { status: 503, headers: NO_STORE },
    );
  }
}
