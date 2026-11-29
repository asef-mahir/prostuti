import assert from "node:assert/strict";
import test from "node:test";
import { getSubscriptionTerms } from "../lib/applink/terms.js";

const PRICE_KEY = "APPLINK_SUBSCRIPTION_PRICE_BDT";
const FREQUENCY_KEY = "APPLINK_SUBSCRIPTION_FREQUENCY";

const original = {
  [PRICE_KEY]: process.env[PRICE_KEY],
  [FREQUENCY_KEY]: process.env[FREQUENCY_KEY],
};

function restore() {
  for (const key of [PRICE_KEY, FREQUENCY_KEY]) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
}

test("subscription terms come from server-side configuration", () => {
  process.env[PRICE_KEY] = "0.2";
  process.env[FREQUENCY_KEY] = "daily";

  assert.deepEqual(getSubscriptionTerms(), {
    priceBdt: "0.2",
    frequency: "daily",
    frequencyLabel: "দিন",
  });

  restore();
});

test("missing or malformed terms fail closed", () => {
  delete process.env[PRICE_KEY];
  delete process.env[FREQUENCY_KEY];
  assert.equal(getSubscriptionTerms(), null);

  process.env[PRICE_KEY] = "0.2";
  process.env[FREQUENCY_KEY] = "hourly";
  assert.equal(getSubscriptionTerms(), null);

  process.env[PRICE_KEY] = "free";
  process.env[FREQUENCY_KEY] = "daily";
  assert.equal(getSubscriptionTerms(), null);

  process.env[PRICE_KEY] = "0.2";
  delete process.env[FREQUENCY_KEY];
  assert.equal(getSubscriptionTerms(), null);

  restore();
});
