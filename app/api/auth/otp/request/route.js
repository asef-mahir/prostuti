import { getApplinkOtpAdapter, getAuthMode } from "../../../../../lib/applink/index.js";
import { createOtpChallenge } from "../../../../../lib/applink/challenges.js";
import { getSubscriptionTerms } from "../../../../../lib/applink/terms.js";
import { createOtpChallengeCookie } from "../../../../../lib/auth/otp-cookie.js";
import { mockAuthIsAvailable, normalizePhoneE164, readJsonObject } from "../../../../../lib/auth/validation.js";

const NO_STORE = { "Cache-Control": "no-store" };

function safeErrorDetails(error) {
  return {
    name: typeof error?.name === "string" ? error.name : "Error",
    statusCode: typeof error?.statusCode === "string" ? error.statusCode : null,
    code: typeof error?.code === "string" ? error.code : null,
    retryable: error?.retryable === true,
    configuration: error?.configuration === true,
  };
}

function safeStatusDetail(value) {
  if (typeof value !== "string") return null;
  const password = process.env.APPLINK_PASSWORD;
  const redacted = password ? value.split(password).join("[redacted]") : value;
  return redacted.slice(0, 200);
}

function requestFailure(result) {
  console.warn("[otp/request] AppLink rejected", {
    statusCode: result.statusCode,
    statusDetail: safeStatusDetail(result.statusDetail),
  });

  if (result.statusCode === "E1343") {
    return Response.json(
      { error: "This number is not enabled for testing yet." },
      { status: 403, headers: NO_STORE },
    );
  }

  if (result.statusCode === "E1312" || result.statusCode === "E1856") {
    return Response.json(
      { error: "The phone number was rejected." },
      { status: 400, headers: NO_STORE },
    );
  }

  return Response.json(
    { error: "OTP request is unavailable." },
    { status: 503, headers: NO_STORE },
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
  if (!phoneE164) {
    return Response.json(
      { error: "Enter a phone number in E.164 format." },
      { status: 400, headers: NO_STORE },
    );
  }

  let terms = null;

  if (mode === "applink") {
    terms = getSubscriptionTerms();
    if (!terms) {
      return Response.json(
        { error: "Subscription terms are not configured." },
        { status: 503, headers: NO_STORE },
      );
    }

    // AppLink treats OTP verification as consent to the subscription charge.
    // Refuse to send a code until the user has seen and accepted the price.
    if (body?.consent !== true) {
      return Response.json(
        { error: "Consent to the subscription charge is required." },
        { status: 400, headers: NO_STORE },
      );
    }
  }

  try {
    const result = await getApplinkOtpAdapter().requestOtp({ phoneE164 });
    if (!result.accepted) return requestFailure(result);

    if (mode === "applink") {
      const challenge = await createOtpChallenge({
        phoneE164,
        referenceNo: result.referenceNo,
        terms,
        consentedAt: new Date(),
      });

      if (challenge.limited) {
        return Response.json(
          { error: "Too many code requests. Try again later." },
          { status: 429, headers: NO_STORE },
        );
      }

      const headers = new Headers(NO_STORE);
      headers.append("Set-Cookie", createOtpChallengeCookie(challenge.id));

      return Response.json(
        {
          accepted: true,
          mode: "applink",
          delivery: "sms",
          message: "OTP sent by SMS.",
        },
        { headers },
      );
    }

    const response = {
      accepted: true,
      mode: "mock",
      delivery: "not_sent",
      message: result.message,
    };

    // The mock code is fixed and public by design; show it whenever mock mode
    // is enabled so the labelled demo stays usable outside local development.
    if (mockAuthIsAvailable()) {
      response.developmentCode = result.developmentCode;
    }

    return Response.json(response, { headers: NO_STORE });
  } catch (error) {
    console.error("[otp/request] failed", safeErrorDetails(error));
    return Response.json(
      { error: "OTP request is unavailable." },
      { status: 503, headers: NO_STORE },
    );
  }
}
