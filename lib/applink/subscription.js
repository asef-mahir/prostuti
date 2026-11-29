/**
 * Subscription helpers shared by the OTP routes and the AppLink callback.
 *
 * AppLink treats OTP verification as consent to a paid subscription, so the app
 * must only admit a user whose subscription is actually active. AppLink returns
 * HTTP 200 even for failures, so the status string is the only signal.
 */

const USABLE_STATUSES = new Set(["REGISTERED", "TRIAL"]);

export function normalizeSubscriptionStatus(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : null;
}

export function canUseService(status) {
  const normalized = normalizeSubscriptionStatus(status);
  return normalized !== null && USABLE_STATUSES.has(normalized);
}

/**
 * `tel:8801900000000` -> `+8801900000000`.
 *
 * Masked values are opaque and deliberately rejected: the app cannot map them
 * to a stored phone number, and number masking is disabled for this app.
 */
export function fromApplinkSubscriberId(value) {
  if (typeof value !== "string") return null;

  const id = value.trim();
  if (!/^tel:88019\d{8}$/.test(id)) return null;

  return `+${id.slice(4)}`;
}

/**
 * The subscriber notification carries our own API password in the body.
 * Strip it before the payload reaches a log, an error report or any handler.
 */
export function redactApplinkSecrets(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return body;

  const safe = { ...body };
  delete safe.password;
  return safe;
}

export function parseSubscriptionNotification(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;

  const phoneE164 = fromApplinkSubscriberId(body.subscriberId);
  const status = normalizeSubscriptionStatus(body.status);
  if (!phoneE164 || !status) return null;

  return {
    phoneE164,
    status,
    frequency:
      typeof body.frequency === "string" ? body.frequency.trim().toLowerCase() : null,
  };
}
