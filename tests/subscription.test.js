import assert from "node:assert/strict";
import test from "node:test";
import {
  canUseService,
  fromApplinkSubscriberId,
  normalizeSubscriptionStatus,
  parseSubscriptionNotification,
  redactApplinkSecrets,
} from "../lib/applink/subscription.js";

test("only REGISTERED and TRIAL admit a subscriber", () => {
  assert.equal(canUseService("REGISTERED"), true);
  assert.equal(canUseService("trial"), true);
  assert.equal(canUseService("  Registered  "), true);

  for (const status of [
    "REG_PENDING",
    "INITIAL",
    "TEMPORARY_BLOCKED",
    "UNREGISTERED",
    null,
    undefined,
    "",
    42,
  ]) {
    assert.equal(canUseService(status), false, `expected ${String(status)} to be blocked`);
  }
});

test("subscription statuses normalise before comparison", () => {
  assert.equal(normalizeSubscriptionStatus(" registered "), "REGISTERED");
  assert.equal(normalizeSubscriptionStatus("UNREGISTERED."), "UNREGISTERED");
  assert.equal(normalizeSubscriptionStatus(null), null);
});

test("callback subscriber ids convert to stored E.164 numbers", () => {
  assert.equal(fromApplinkSubscriberId("tel:8801900000000"), "+8801900000000");
  assert.equal(fromApplinkSubscriberId("tel:8801700000000"), null);
  assert.equal(fromApplinkSubscriberId("tel:8801400000000"), null);
  assert.equal(fromApplinkSubscriberId("tel:8801"), null);
  assert.equal(fromApplinkSubscriberId("tel:abc"), null);
  assert.equal(fromApplinkSubscriberId("tel: 8801700000000"), null);
  assert.equal(fromApplinkSubscriberId(null), null);
});

test("a documented notification body is parsed", () => {
  const parsed = parseSubscriptionNotification({
    subscriberId: "tel:8801900000000",
    status: "registered",
    frequency: "DAILY",
    password: "not-returned",
  });

  assert.deepEqual(parsed, {
    subscriberId: "tel:8801900000000",
    phoneE164: "+8801900000000",
    status: "REGISTERED",
    frequency: "daily",
  });
});

test("malformed notifications are rejected and masked ids remain opaque", () => {
  assert.equal(
    parseSubscriptionNotification({ subscriberId: "masked-value", status: "REGISTERED" }),
    null,
  );
  assert.equal(parseSubscriptionNotification({ subscriberId: "tel:8801900000000" }), null);
  assert.deepEqual(
    parseSubscriptionNotification({ subscriberId: "tel:masked-subscriber", status: "REGISTERED" }),
    {
      subscriberId: "tel:masked-subscriber",
      phoneE164: null,
      status: "REGISTERED",
      frequency: null,
    },
  );
  assert.equal(parseSubscriptionNotification(null), null);
  assert.equal(parseSubscriptionNotification([]), null);
});

test("redaction removes the password without mutating the original body", () => {
  const body = {
    subscriberId: "tel:8801900000000",
    status: "REGISTERED",
    password: "secret",
  };

  const safe = redactApplinkSecrets(body);

  assert.equal("password" in safe, false);
  assert.equal(safe.status, "REGISTERED");
  assert.equal(body.password, "secret");
});
