import { mockApplinkOtpAdapter } from "./mock.js";

export function getApplinkOtpAdapter() {
  const mode = process.env.AUTH_MODE ?? "mock";

  if (mode === "mock") {
    return mockApplinkOtpAdapter;
  }

  if (mode === "applink") {
    throw new Error(
      "Live Applink OTP is not configured. Confirm official documentation and credentials before enabling it.",
    );
  }

  throw new Error(`Unsupported AUTH_MODE: ${mode}`);
}
