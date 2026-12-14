import assert from "node:assert/strict";
import test from "node:test";
import { hasPracticeAccess } from "../lib/auth/practice-access.js";

test("practice access requires a signed-in user id", async () => {
  assert.equal(await hasPracticeAccess({ db: {}, userId: null, authMode: "mock" }), false);
});

test("mock sessions can browse without AppLink subscription lookup", async () => {
  const db = {
    user: { findUnique: () => assert.fail("mock mode must not query subscriber data") },
  };

  assert.equal(await hasPracticeAccess({ db, userId: "user-1", authMode: "mock" }), true);
});

test("live practice access requires an active AppLink subscription", async () => {
  const db = {
    user: {
      async findUnique() {
        return { phoneE164: "+8801912345678" };
      },
    },
    subscriptionState: {
      async findUnique() {
        return { status: "REGISTERED" };
      },
    },
  };

  assert.equal(await hasPracticeAccess({ db, userId: "user-1", authMode: "applink" }), true);
});

test("live practice access rejects missing or inactive subscribers", async () => {
  const db = {
    user: {
      async findUnique() {
        return { phoneE164: "+8801912345678" };
      },
    },
    subscriptionState: {
      async findUnique() {
        return { status: "UNREGISTERED" };
      },
    },
  };

  assert.equal(await hasPracticeAccess({ db, userId: "user-1", authMode: "applink" }), false);
  assert.equal(await hasPracticeAccess({ db: { user: { findUnique: async () => null } }, userId: "user-2", authMode: "applink" }), false);
});
