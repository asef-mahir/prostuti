import assert from "node:assert/strict";
import test from "node:test";
import {
  OTP_CHALLENGE_COOKIE_NAME,
  clearOtpChallengeCookie,
  createOtpChallengeCookie,
  readOtpChallengeId,
} from "../lib/auth/otp-cookie.js";

const CHALLENGE_ID = "4b0d5f6a-2f4c-4d9e-9a3b-7c1e2d3f4a5b";

function requestWithCookie(value) {
  return new Request("http://localhost/api/auth/otp/verify", {
    headers: { cookie: `${OTP_CHALLENGE_COOKIE_NAME}=${value}` },
  });
}

test("challenge cookie is HttpOnly, short-lived, and scoped to the OTP routes", () => {
  const cookie = createOtpChallengeCookie(CHALLENGE_ID);

  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Path=\/api\/auth\/otp/);
  assert.match(cookie, /Max-Age=300/);
  assert.ok(cookie.includes(CHALLENGE_ID));
});

test("clearing the challenge cookie expires it immediately", () => {
  const cookie = clearOtpChallengeCookie();

  assert.match(cookie, /Max-Age=0/);
  assert.match(cookie, /Path=\/api\/auth\/otp/);
});

test("reads a valid challenge id from the request cookie", () => {
  assert.equal(readOtpChallengeId(requestWithCookie(CHALLENGE_ID)), CHALLENGE_ID);
});

test("rejects a missing or malformed challenge id", () => {
  const missing = new Request("http://localhost/api/auth/otp/verify");
  assert.equal(readOtpChallengeId(missing), null);
  assert.equal(readOtpChallengeId(requestWithCookie("not-a-uuid")), null);
  assert.equal(readOtpChallengeId(requestWithCookie("%E0%A4%A")), null);
});
