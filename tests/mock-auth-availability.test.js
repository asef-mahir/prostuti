import assert from "node:assert/strict";
import test from "node:test";
import { mockAuthIsAvailable } from "../lib/auth/validation.js";

const KEYS = ["AUTH_MODE", "NODE_ENV", "ALLOW_MOCK_OTP_IN_PRODUCTION"];

const original = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));

function setEnv(values) {
  for (const key of KEYS) {
    if (values[key] === undefined) delete process.env[key];
    else process.env[key] = values[key];
  }
}

function restore() {
  for (const key of KEYS) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
}

test("mock OTP is available in development", () => {
  setEnv({ AUTH_MODE: "mock", NODE_ENV: "development" });
  assert.equal(mockAuthIsAvailable(), true);
  restore();
});

test("an unset AUTH_MODE behaves like the documented mock default", () => {
  setEnv({ NODE_ENV: "development" });
  assert.equal(mockAuthIsAvailable(), true);
  restore();
});

test("a production build refuses mock OTP by default", () => {
  setEnv({ AUTH_MODE: "mock", NODE_ENV: "production" });
  assert.equal(mockAuthIsAvailable(), false);
  restore();
});

test("a production demo must opt in explicitly", () => {
  setEnv({
    AUTH_MODE: "mock",
    NODE_ENV: "production",
    ALLOW_MOCK_OTP_IN_PRODUCTION: "true",
  });
  assert.equal(mockAuthIsAvailable(), true);

  setEnv({
    AUTH_MODE: "mock",
    NODE_ENV: "production",
    ALLOW_MOCK_OTP_IN_PRODUCTION: "yes",
  });
  assert.equal(mockAuthIsAvailable(), false);
  restore();
});

test("the opt-in cannot enable mock OTP in live mode", () => {
  setEnv({
    AUTH_MODE: "applink",
    NODE_ENV: "production",
    ALLOW_MOCK_OTP_IN_PRODUCTION: "true",
  });
  assert.equal(mockAuthIsAvailable(), false);
  restore();
});
