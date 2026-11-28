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

export function mockAuthIsAvailable() {
  return process.env.AUTH_MODE === "mock" && process.env.NODE_ENV !== "production";
}
