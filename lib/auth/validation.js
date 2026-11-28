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
  const phoneE164 = value.trim();
  return /^\+[1-9]\d{7,14}$/.test(phoneE164) ? phoneE164 : null;
}

export function isSixDigitCode(value) {
  return typeof value === "string" && /^\d{6}$/.test(value);
}

export function mockAuthIsAvailable() {
  return process.env.AUTH_MODE === "mock" && process.env.NODE_ENV !== "production";
}
