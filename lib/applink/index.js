import { mockApplinkOtpAdapter } from "./mock.js";
import { createLiveApplinkOtpAdapter } from "./live.js";

export function getAuthMode() {
  return process.env.AUTH_MODE ?? "mock";
}

export function getApplinkOtpAdapter() {
  const mode = getAuthMode();

  if (mode === "mock") {
    return mockApplinkOtpAdapter;
  }

  if (mode === "applink") {
    return createLiveApplinkOtpAdapter();
  }

  throw new Error(`Unsupported AUTH_MODE: ${mode}`);
}
