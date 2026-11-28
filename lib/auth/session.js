import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "prostuti_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (
    typeof secret !== "string" ||
    Buffer.byteLength(secret) < 32 ||
    /replace|example|changeme/i.test(secret)
  ) {
    throw new Error("SESSION_SECRET must be a private random value of at least 32 bytes.");
  }

  return secret;
}

function sign(payload) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (typeof userId !== "string" || userId.length === 0) {
    throw new Error("A user id is required to create a session.");
  }

  const payload = Buffer.from(
    JSON.stringify({
      userId,
      expiresAt: nowSeconds + SESSION_MAX_AGE_SECONDS,
    }),
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (typeof token !== "string") return null;

  const [payload, signature, ...extraParts] = token.split(".");
  if (!payload || !signature || extraParts.length > 0) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(payload) || !/^[A-Za-z0-9_-]+$/.test(signature)) return null;

  let expectedSignature;
  let providedSignature;
  try {
    expectedSignature = Buffer.from(sign(payload), "base64url");
    providedSignature = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }

  if (
    expectedSignature.length !== providedSignature.length ||
    !timingSafeEqual(expectedSignature, providedSignature)
  ) {
    return null;
  }

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof session.userId !== "string" ||
      session.userId.length === 0 ||
      !Number.isInteger(session.expiresAt) ||
      session.expiresAt <= nowSeconds
    ) {
      return null;
    }

    return session.userId;
  } catch {
    return null;
  }
}

export function getSessionUserId(request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const sessionCookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));

  if (!sessionCookie) return null;

  const token = sessionCookie.slice(SESSION_COOKIE_NAME.length + 1);
  try {
    return verifySessionToken(decodeURIComponent(token));
  } catch {
    return null;
  }
}

export function createSessionCookie(token) {
  const attributes = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];

  if (process.env.NODE_ENV === "production") attributes.push("Secure");

  return attributes.join("; ");
}

export function clearSessionCookie() {
  const attributes = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
  ];

  if (process.env.NODE_ENV === "production") attributes.push("Secure");

  return attributes.join("; ");
}
