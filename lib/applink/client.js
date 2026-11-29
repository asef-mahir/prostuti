/**
 * Server-only AppLink HTTP client.
 *
 * AppLink returns HTTP 200 even for application-level failures, so success is
 * decided from `statusCode` in the response body, never from `response.ok`.
 * Credentials stay in server-side environment variables and are never logged.
 */

const REQUEST_TIMEOUT_MS = 15_000;
const CONTENT_TYPE = "application/json;charset=utf-8";

const TRANSIENT_STATUS_CODES = new Set([
  "E1318",
  "E1319",
  "E1341",
  "E1601",
  "E1602",
  "E1603",
]);

const CONFIGURATION_STATUS_CODES = new Set([
  "E1301",
  "E1303",
  "E1309",
  "E1311",
  "E1313",
  "E1315",
  "E1328",
  "E1331",
]);

export class ApplinkError extends Error {
  constructor(message, { statusCode = null, retryable = false, configuration = false } = {}) {
    super(message);
    this.name = "ApplinkError";
    this.statusCode = statusCode;
    this.retryable = retryable;
    this.configuration = configuration;
  }
}

export function readApplinkConfig() {
  const required = {
    APPLINK_APP_ID: process.env.APPLINK_APP_ID,
    APPLINK_PASSWORD: process.env.APPLINK_PASSWORD,
    APPLINK_OTP_REQUEST_URL: process.env.APPLINK_OTP_REQUEST_URL,
    APPLINK_OTP_VERIFY_URL: process.env.APPLINK_OTP_VERIFY_URL,
  };

  const missing = Object.entries(required)
    .filter(([, value]) => typeof value !== "string" || value.trim().length === 0)
    .map(([name]) => name);

  if (missing.length > 0) {
    throw new ApplinkError(`Missing AppLink configuration: ${missing.join(", ")}.`, {
      configuration: true,
    });
  }

  return {
    applicationId: required.APPLINK_APP_ID,
    password: required.APPLINK_PASSWORD,
    otpRequestUrl: required.APPLINK_OTP_REQUEST_URL,
    otpVerifyUrl: required.APPLINK_OTP_VERIFY_URL,
  };
}

export function readApplinkSubscriptionConfig() {
  const required = {
    APPLINK_APP_ID: process.env.APPLINK_APP_ID,
    APPLINK_PASSWORD: process.env.APPLINK_PASSWORD,
    APPLINK_SUBSCRIPTION_SEND_URL: process.env.APPLINK_SUBSCRIPTION_SEND_URL,
  };

  const missing = Object.entries(required)
    .filter(([, value]) => typeof value !== "string" || value.trim().length === 0)
    .map(([name]) => name);

  if (missing.length > 0) {
    throw new ApplinkError(`Missing AppLink configuration: ${missing.join(", ")}.`, {
      configuration: true,
    });
  }

  return {
    applicationId: required.APPLINK_APP_ID,
    password: required.APPLINK_PASSWORD,
    subscriptionSendUrl: required.APPLINK_SUBSCRIPTION_SEND_URL,
  };
}

export async function postApplink(
  url,
  payload,
  { fetchImpl = fetch, timeoutMs = REQUEST_TIMEOUT_MS } = {},
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": CONTENT_TYPE },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: controller.signal,
    });
  } catch {
    throw new ApplinkError("AppLink did not respond before the timeout.", {
      retryable: true,
    });
  } finally {
    clearTimeout(timer);
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApplinkError("AppLink returned a response that is not JSON.", {
      retryable: response.status >= 500,
    });
  }

  if (!body || typeof body !== "object" || typeof body.statusCode !== "string") {
    throw new ApplinkError("AppLink response is missing a statusCode.", {
      retryable: true,
    });
  }

  return body;
}

export function isRetryableStatusCode(statusCode) {
  return TRANSIENT_STATUS_CODES.has(statusCode);
}

export function isConfigurationStatusCode(statusCode) {
  return CONFIGURATION_STATUS_CODES.has(statusCode);
}
