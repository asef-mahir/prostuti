import assert from "node:assert/strict";
import test from "node:test";
import { isOtpCode, normalizePhoneE164 } from "../lib/auth/validation.js";

test("OTP validation accepts digit codes without assuming a fixed length", () => {
  assert.equal(isOtpCode("12345"), true);
  assert.equal(isOtpCode("123456"), true);
  assert.equal(isOtpCode("123456789012345"), true);
  assert.equal(isOtpCode(""), false);
  assert.equal(isOtpCode("12A45"), false);
  assert.equal(isOtpCode(12345), false);
});

test("Banglalink local numbers beginning 019 normalize to E.164", () => {
  assert.equal(normalizePhoneE164("01912345678"), "+8801912345678");
  assert.equal(normalizePhoneE164(" 01912 345 678 "), "+8801912345678");
});

test("international Banglalink 019 numbers remain in the consistent format", () => {
  assert.equal(normalizePhoneE164("+8801912345678"), "+8801912345678");
  assert.equal(normalizePhoneE164("+880 19 1234 5678"), "+8801912345678");
});

test("portal-style 88019 numbers without a plus normalize", () => {
  assert.equal(normalizePhoneE164("8801912345678"), "+8801912345678");
  assert.equal(normalizePhoneE164(" 880 19 1234 5678 "), "+8801912345678");
});

test("non-Banglalink prefixes and invalid phone formats are rejected", () => {
  assert.equal(normalizePhoneE164("01712345678"), null);
  assert.equal(normalizePhoneE164("01812345678"), null);
  assert.equal(normalizePhoneE164("01612345678"), null);
  assert.equal(normalizePhoneE164("01412345678"), null);
  assert.equal(normalizePhoneE164("1712345678"), null);
  assert.equal(normalizePhoneE164("8801712345678"), null);
  assert.equal(normalizePhoneE164("+14155552671"), null);
  assert.equal(normalizePhoneE164("0191234567"), null);
  assert.equal(normalizePhoneE164(null), null);
});
