export const OTP_CHALLENGE_COOKIE_NAME = "prostuti_otp_challenge";
export const OTP_CHALLENGE_COOKIE_MAX_AGE_SECONDS = 5 * 60;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function readOtpChallengeId(request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${OTP_CHALLENGE_COOKIE_NAME}=`));

  if (!match) return null;

  let value;
  try {
    value = decodeURIComponent(match.slice(OTP_CHALLENGE_COOKIE_NAME.length + 1));
  } catch {
    return null;
  }

  return UUID_PATTERN.test(value) ? value : null;
}

export function createOtpChallengeCookie(id) {
  const attributes = [
    `${OTP_CHALLENGE_COOKIE_NAME}=${encodeURIComponent(id)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/api/auth/otp",
    `Max-Age=${OTP_CHALLENGE_COOKIE_MAX_AGE_SECONDS}`,
  ];

  if (process.env.NODE_ENV === "production") attributes.push("Secure");

  return attributes.join("; ");
}

export function clearOtpChallengeCookie() {
  const attributes = [
    `${OTP_CHALLENGE_COOKIE_NAME}=`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/api/auth/otp",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  ];

  if (process.env.NODE_ENV === "production") attributes.push("Secure");

  return attributes.join("; ");
}
