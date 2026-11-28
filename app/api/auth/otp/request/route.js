import { getApplinkOtpAdapter } from "../../../../../lib/applink/index.js";
import { mockAuthIsAvailable, normalizePhoneE164, readJsonObject } from "../../../../../lib/auth/validation.js";

export async function POST(request) {
  if (!mockAuthIsAvailable()) {
    return Response.json({ error: "Mock OTP is available only in development." }, { status: 503 });
  }

  const body = await readJsonObject(request);
  const phoneE164 = normalizePhoneE164(body?.phoneE164);
  if (!phoneE164) {
    return Response.json({ error: "Enter a phone number in E.164 format." }, { status: 400 });
  }

  try {
    const result = await getApplinkOtpAdapter().requestOtp({ phoneE164 });
    if (!result.accepted) {
      return Response.json({ error: "A phone number is required." }, { status: 400 });
    }

    const response = {
      accepted: true,
      mode: "mock",
      delivery: "not_sent",
      message: result.message,
    };

    if (process.env.NODE_ENV === "development") {
      response.developmentCode = result.developmentCode;
    }

    return Response.json(response, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "OTP request is unavailable." }, { status: 503 });
  }
}
