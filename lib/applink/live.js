import {
  ApplinkError,
  postApplink,
  readApplinkConfig,
  readApplinkSubscriptionConfig,
} from "./client.js";

const SUCCESS = "S1000";

/**
 * AppLink publishes `tel:8801...` (no plus) for the OTP endpoints. The
 * AppLink team confirmed this app is provisioned for Banglalink 019 numbers.
 * Normalisation happens here, once, so no caller builds `tel:` inline.
 */
export function toApplinkSubscriberId(phoneE164) {
  if (typeof phoneE164 !== "string") return null;

  const phone = phoneE164.trim();
  if (!/^\+88019\d{8}$/.test(phone)) return null;

  return `tel:${phone.slice(1)}`;
}

export function createLiveApplinkOtpAdapter({ fetchImpl = fetch, timeoutMs } = {}) {
  return {
    async requestOtp({ phoneE164 }) {
      const subscriberId = toApplinkSubscriberId(phoneE164);
      if (!subscriberId) {
        return {
          accepted: false,
          mode: "applink",
          delivery: "not_sent",
          statusCode: "E1312",
        };
      }

      const config = readApplinkConfig();
      const body = await postApplink(
        config.otpRequestUrl,
        {
          applicationId: config.applicationId,
          password: config.password,
          subscriberId,
        },
        { fetchImpl, timeoutMs },
      );

      if (body.statusCode !== SUCCESS) {
        return {
          accepted: false,
          mode: "applink",
          delivery: "not_sent",
          statusCode: body.statusCode,
          statusDetail: typeof body.statusDetail === "string" ? body.statusDetail : null,
        };
      }

      if (typeof body.referenceNo !== "string" || body.referenceNo.length === 0) {
        throw new ApplinkError("AppLink accepted the request without a referenceNo.");
      }

      return {
        accepted: true,
        mode: "applink",
        delivery: "sms",
        referenceNo: body.referenceNo,
      };
    },

    async verifyOtp({ code, referenceNo }) {
      if (typeof referenceNo !== "string" || referenceNo.length === 0) {
        return {
          verified: false,
          mode: "applink",
          statusCode: "E1855",
        };
      }

      const config = readApplinkConfig();
      const body = await postApplink(
        config.otpVerifyUrl,
        {
          applicationId: config.applicationId,
          password: config.password,
          referenceNo,
          otp: code,
        },
        { fetchImpl, timeoutMs },
      );

      const verified = body.statusCode === SUCCESS;
      const subscriberId = body.subscriberId;
      const hasSubscriberId =
        typeof subscriberId === "string" && subscriberId.startsWith("tel:") && subscriberId.length > 4;
      if (verified && !hasSubscriberId) {
        throw new ApplinkError("AppLink verification succeeded without a subscriberId.");
      }

      return {
        verified,
        mode: "applink",
        statusCode: body.statusCode,
        statusDetail: typeof body.statusDetail === "string" ? body.statusDetail : null,
        subscriptionStatus:
          typeof body.subscriptionStatus === "string" ? body.subscriptionStatus : null,
        subscriberId: hasSubscriberId ? subscriberId : null,
      };
    },
  };
}

/**
 * AppLink's OTP verify is the web opt-in step. Unsubscribe uses the separate
 * Subscription Send API with the documented string action "0".
 */
export function createLiveApplinkSubscriptionAdapter({ fetchImpl = fetch, timeoutMs } = {}) {
  return {
    async unregisterSubscriber({ subscriberId }) {
      if (
        typeof subscriberId !== "string" ||
        !subscriberId.startsWith("tel:") ||
        subscriberId.length <= 4
      ) {
        return { accepted: false, mode: "applink", statusCode: "E1312" };
      }

      const config = readApplinkSubscriptionConfig();
      const body = await postApplink(
        config.subscriptionSendUrl,
        {
          applicationId: config.applicationId,
          password: config.password,
          subscriberId,
          action: "0",
        },
        { fetchImpl, timeoutMs },
      );

      return {
        accepted: body.statusCode === SUCCESS,
        mode: "applink",
        statusCode: body.statusCode,
        statusDetail: typeof body.statusDetail === "string" ? body.statusDetail : null,
        subscriptionStatus:
          typeof body.subscriptionStatus === "string" ? body.subscriptionStatus : null,
      };
    },
  };
}
