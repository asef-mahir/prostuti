import { mockAuthIsAvailable } from "../auth/validation.js";

const DEVELOPMENT_OTP = "123456";

function ensureMockAllowed() {
  if (!mockAuthIsAvailable()) {
    throw new Error("The mock Applink OTP adapter is not enabled for this environment.");
  }
}

export const mockApplinkOtpAdapter = {
  async requestOtp({ phoneE164 }) {
    ensureMockAllowed();

    if (typeof phoneE164 !== "string" || phoneE164.length === 0) {
      return { accepted: false, mode: "mock", delivery: "not_sent" };
    }

    return {
      accepted: true,
      mode: "mock",
      delivery: "not_sent",
      developmentCode: DEVELOPMENT_OTP,
      message: "Development mock only; no OTP was sent by SMS.",
    };
  },

  async verifyOtp({ phoneE164, code }) {
    ensureMockAllowed();

    return {
      verified:
        typeof phoneE164 === "string" &&
        phoneE164.length > 0 &&
        code === DEVELOPMENT_OTP,
      mode: "mock",
    };
  },
};
