import assert from "node:assert/strict";
import test from "node:test";
import { normalizePhoneE164 } from "../lib/auth/validation.js";

test("Bangladesh local mobile numbers normalize to a consistent server format", () => {
  assert.equal(normalizePhoneE164("01712345678"), "+8801712345678");
  assert.equal(normalizePhoneE164(" 01712 345 678 "), "+8801712345678");
});

test("international Bangladesh numbers remain in the consistent format", () => {
  assert.equal(normalizePhoneE164("+8801712345678"), "+8801712345678");
  assert.equal(normalizePhoneE164("+880 171 234 5678"), "+8801712345678");
});

test("invalid or non-Bangladesh phone formats are rejected", () => {
  assert.equal(normalizePhoneE164("1712345678"), null);
  assert.equal(normalizePhoneE164("+14155552671"), null);
  assert.equal(normalizePhoneE164("0171234567"), null);
  assert.equal(normalizePhoneE164(null), null);
});
