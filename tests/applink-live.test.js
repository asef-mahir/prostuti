import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import http from "node:http";
import {
  ApplinkError,
  postApplink,
  readApplinkConfig,
  readApplinkSubscriptionConfig,
} from "../lib/applink/client.js";
import {
  createLiveApplinkOtpAdapter,
  createLiveApplinkSubscriptionAdapter,
  toApplinkSubscriberId,
} from "../lib/applink/live.js";

const ENV_KEYS = [
  "APPLINK_APP_ID",
  "APPLINK_PASSWORD",
  "APPLINK_OTP_REQUEST_URL",
  "APPLINK_OTP_VERIFY_URL",
  "APPLINK_SUBSCRIPTION_SEND_URL",
];

const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

let server;
let baseUrl;

before(async () => {
  server = http.createServer((request, response) => {
    let raw = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      raw += chunk;
    });
    request.on("end", () => {
      const body = JSON.parse(raw || "{}");
      response.setHeader("Content-Type", "application/json;charset=utf-8");

      if (request.url === "/otp/request") {
        if (body.applicationId !== "APP_TEST" || body.password !== "test-password") {
          response.end(JSON.stringify({ statusCode: "E1313", statusDetail: "Authentication failed." }));
          return;
        }

        if (body.subscriberId !== "tel:8801900000000") {
          response.end(JSON.stringify({ statusCode: "E1312", statusDetail: "Invalid request." }));
          return;
        }

        response.end(
          JSON.stringify({
            version: "1.0",
            statusCode: "S1000",
            referenceNo: "REF123",
            statusDetail: "Success",
          }),
        );
        return;
      }

      if (request.url === "/otp/verify") {
        if (body.referenceNo !== "REF123" || !["123456", "01234"].includes(body.otp)) {
          response.end(JSON.stringify({ statusCode: "E1850", statusDetail: "Invalid OTP." }));
          return;
        }

        response.end(
          JSON.stringify({
            version: "1.0",
            statusCode: "S1000",
            subscriptionStatus: "REGISTERED",
            subscriberId: "tel:8801900000000",
            statusDetail: "Success",
          }),
        );
        return;
      }

      if (request.url === "/subscription/send") {
        if (
          body.applicationId !== "APP_TEST" ||
          body.password !== "test-password" ||
          body.subscriberId !== "tel:8801900000000" ||
          body.action !== "0"
        ) {
          response.end(JSON.stringify({ statusCode: "E1312", statusDetail: "Invalid request." }));
          return;
        }

        response.end(
          JSON.stringify({
            version: "1.0",
            statusCode: "S1000",
            statusDetail: "Success.",
            subscriptionStatus: "UNREGISTERED.",
          }),
        );
        return;
      }

      response.statusCode = 404;
      response.end(JSON.stringify({}));
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  process.env.APPLINK_APP_ID = "APP_TEST";
  process.env.APPLINK_PASSWORD = "test-password";
  process.env.APPLINK_OTP_REQUEST_URL = `${baseUrl}/otp/request`;
  process.env.APPLINK_OTP_VERIFY_URL = `${baseUrl}/otp/verify`;
  process.env.APPLINK_SUBSCRIPTION_SEND_URL = `${baseUrl}/subscription/send`;
});

after(async () => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }

  await new Promise((resolve) => server.close(resolve));
});

test("subscriber ids use the tel: form published for OTP", () => {
  assert.equal(toApplinkSubscriberId("+8801900000000"), "tel:8801900000000");
  assert.equal(toApplinkSubscriberId("+8801700000000"), null);
  assert.equal(toApplinkSubscriberId("01700000000"), null);
  assert.equal(toApplinkSubscriberId(""), null);
});

test("live OTP request returns a reference number without exposing credentials", async () => {
  const adapter = createLiveApplinkOtpAdapter();
  const result = await adapter.requestOtp({ phoneE164: "+8801900000000" });

  assert.equal(result.accepted, true);
  assert.equal(result.mode, "applink");
  assert.equal(result.delivery, "sms");
  assert.equal(result.referenceNo, "REF123");
});

test("live OTP adapter rejects non-Banglalink numbers before making a request", async () => {
  let called = false;
  const adapter = createLiveApplinkOtpAdapter({
    fetchImpl: async () => {
      called = true;
      throw new Error("should not make an outbound request");
    },
  });

  const result = await adapter.requestOtp({ phoneE164: "+8801700000000" });

  assert.equal(result.accepted, false);
  assert.equal(result.statusCode, "E1312");
  assert.equal(called, false);
});

test("HTTP 200 with an error statusCode is treated as a failure", async () => {
  const adapter = createLiveApplinkOtpAdapter();
  const result = await adapter.requestOtp({ phoneE164: "+8801900000001" });

  assert.equal(result.accepted, false);
  assert.equal(result.statusCode, "E1312");
});

test("live OTP verify accepts the correct code", async () => {
  const adapter = createLiveApplinkOtpAdapter();
  const result = await adapter.verifyOtp({
    phoneE164: "+8801900000000",
    code: "123456",
    referenceNo: "REF123",
  });

  assert.equal(result.verified, true);
  assert.equal(result.subscriptionStatus, "REGISTERED");
  assert.equal(result.subscriberId, "tel:8801900000000");
});

test("live OTP verify accepts a five-digit code and preserves its leading zero", async () => {
  const adapter = createLiveApplinkOtpAdapter();
  const result = await adapter.verifyOtp({
    phoneE164: "+8801900000000",
    code: "01234",
    referenceNo: "REF123",
  });

  assert.equal(result.verified, true);
  assert.equal(result.subscriptionStatus, "REGISTERED");
});

test("subscription unregister sends the exact opaque id and string action 0", async () => {
  const adapter = createLiveApplinkSubscriptionAdapter();
  const result = await adapter.unregisterSubscriber({ subscriberId: "tel:8801900000000" });

  assert.equal(result.accepted, true);
  assert.equal(result.statusCode, "S1000");
  assert.equal(result.subscriptionStatus, "UNREGISTERED.");
});

test("subscription unregister fails closed when its endpoint is not configured", () => {
  delete process.env.APPLINK_SUBSCRIPTION_SEND_URL;

  assert.throws(
    () => readApplinkSubscriptionConfig(),
    (error) =>
      error instanceof ApplinkError &&
      error.configuration === true &&
      error.message.includes("APPLINK_SUBSCRIPTION_SEND_URL") &&
      !error.message.includes("test-password"),
  );

  process.env.APPLINK_SUBSCRIPTION_SEND_URL = `${baseUrl}/subscription/send`;
});

test("live OTP verify rejects a wrong code", async () => {
  const adapter = createLiveApplinkOtpAdapter();
  const result = await adapter.verifyOtp({
    phoneE164: "+8801900000000",
    code: "000000",
    referenceNo: "REF123",
  });

  assert.equal(result.verified, false);
  assert.equal(result.statusCode, "E1850");
});

test("verify refuses to call AppLink without a server-held reference number", async () => {
  const adapter = createLiveApplinkOtpAdapter();
  const result = await adapter.verifyOtp({ phoneE164: "+8801900000000", code: "123456" });

  assert.equal(result.verified, false);
  assert.equal(result.statusCode, "E1855");
});

test("missing configuration is reported without printing secret values", () => {
  delete process.env.APPLINK_PASSWORD;

  assert.throws(
    () => readApplinkConfig(),
    (error) =>
      error instanceof ApplinkError &&
      error.configuration === true &&
      error.message.includes("APPLINK_PASSWORD") &&
      !error.message.includes("test-password"),
  );

  process.env.APPLINK_PASSWORD = "test-password";
});

test("a hanging request times out as retryable", async () => {
  const hangingFetch = (_url, options) =>
    new Promise((_resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(new Error("aborted")));
    });

  await assert.rejects(
    postApplink("http://127.0.0.1/otp/request", {}, { fetchImpl: hangingFetch, timeoutMs: 20 }),
    (error) => error instanceof ApplinkError && error.retryable === true,
  );
});
