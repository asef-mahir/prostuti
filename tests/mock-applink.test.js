import assert from "node:assert/strict";
import test from "node:test";
import { mockApplinkOtpAdapter } from "../lib/applink/mock.js";

test("mock OTP request says no SMS was sent and gives a development code", async () => {
  const result = await mockApplinkOtpAdapter.requestOtp({
    phoneE164: "+8801700000000",
  });

  assert.equal(result.mode, "mock");
  assert.equal(result.delivery, "not_sent");
  assert.equal(result.developmentCode, "123456");
  assert.match(result.message, /no OTP was sent/i);
});

test("mock OTP verification accepts only the fixed development code", async () => {
  const accepted = await mockApplinkOtpAdapter.verifyOtp({
    phoneE164: "+8801700000000",
    code: "123456",
  });
  const rejected = await mockApplinkOtpAdapter.verifyOtp({
    phoneE164: "+8801700000000",
    code: "000000",
  });

  assert.equal(accepted.verified, true);
  assert.equal(rejected.verified, false);
});
