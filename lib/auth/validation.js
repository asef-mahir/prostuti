export async function readJsonObject(request) {
  try {
    const value = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    return value;
  } catch {
    return null;
  }
}

export function normalizePhoneE164(value) {
  if (typeof value !== "string") return null;
  const phone = value.trim().replace(/[\s()-]/g, "");

  if (/^01\d{9}$/.test(phone)) {
    return `+880${phone.slice(1)}`;
  }

  if (/^\+8801\d{9}$/.test(phone)) {
    return phone;
  }

  return null;
}

export function isSixDigitCode(value) {
  return typeof value === "string" && /^\d{6}$/.test(value);
}

/**
 * Mock OTP is a development aid, so a production build refuses it by default.
 * The deployed demo sets ALLOW_MOCK_OTP_IN_PRODUCTION=true to stay usable
 * while AppLink approval is pending. The UI labels mock mode either way.
 */
export function mockAuthIsAvailable() {
  // `getAuthMode()` treats an unset AUTH_MODE as mock, so this must too.
  if ((process.env.AUTH_MODE ?? "mock") !== "mock") return false;
  if (process.env.NODE_ENV !== "production") return true;

  return process.env.ALLOW_MOCK_OTP_IN_PRODUCTION === "true";
}
