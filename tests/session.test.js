import assert from "node:assert/strict";
import test from "node:test";
import {
  SESSION_MAX_AGE_SECONDS,
  createSessionCookie,
  createSessionToken,
  getSessionUserId,
  verifySessionToken,
} from "../lib/auth/session.js";

const previousSecret = process.env.SESSION_SECRET;
process.env.SESSION_SECRET = "test-only-session-secret-that-is-not-used-in-production";

test("signed sessions validate and expire", () => {
  const now = 1_800_000_000;
  const token = createSessionToken("user-test-1", now);

  assert.equal(verifySessionToken(token, now), "user-test-1");
  assert.equal(verifySessionToken(token, now + SESSION_MAX_AGE_SECONDS), null);
});

test("tampered session tokens are rejected", () => {
  const token = createSessionToken("user-test-2");
  const [payload, signature] = token.split(".");
  const firstSignatureCharacter = signature[0] === "A" ? "B" : "A";
  const tampered = `${payload}.${firstSignatureCharacter}${signature.slice(1)}`;

  assert.equal(verifySessionToken(tampered), null);
});

test("session identity is read only from the signed cookie", () => {
  const token = createSessionToken("user-from-cookie");
  const request = new Request("http://localhost/api/quiz/start", {
    headers: { cookie: `unrelated=ignore; prostuti_session=${token}` },
  });

  assert.equal(getSessionUserId(request), "user-from-cookie");
  assert.match(createSessionCookie(token), /HttpOnly/);
  assert.match(createSessionCookie(token), /SameSite=Lax/);
});

test.after(() => {
  if (previousSecret === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = previousSecret;
});
