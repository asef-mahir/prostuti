import { getApplinkOtpAdapter } from "../../../../../lib/applink/index.js";
import { createSessionCookie, createSessionToken } from "../../../../../lib/auth/session.js";
import { isSixDigitCode, mockAuthIsAvailable, normalizePhoneE164, readJsonObject } from "../../../../../lib/auth/validation.js";
import { prisma } from "../../../../../lib/prisma.js";

export async function POST(request) {
  if (!mockAuthIsAvailable()) {
    return Response.json({ error: "Mock OTP is available only in development." }, { status: 503 });
  }

  const body = await readJsonObject(request);
  const phoneE164 = normalizePhoneE164(body?.phoneE164);
  if (!phoneE164 || !isSixDigitCode(body?.code)) {
    return Response.json({ error: "A valid phone number and six-digit code are required." }, { status: 400 });
  }

  try {
    const result = await getApplinkOtpAdapter().verifyOtp({ phoneE164, code: body.code });
    if (!result.verified) {
      return Response.json({ error: "The mock OTP is incorrect." }, { status: 401 });
    }

    const user = await prisma.user.upsert({
      where: { phoneE164 },
      update: { lastLoginAt: new Date() },
      create: { phoneE164, lastLoginAt: new Date() },
      select: { id: true },
    });
    const token = createSessionToken(user.id);

    return Response.json(
      { authenticated: true, mode: "mock" },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie": createSessionCookie(token),
        },
      },
    );
  } catch {
    return Response.json({ error: "OTP verification is unavailable." }, { status: 503 });
  }
}
