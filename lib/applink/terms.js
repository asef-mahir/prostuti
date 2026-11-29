/**
 * The price and frequency shown to the user before OTP verification.
 *
 * These must match the values configured in the AppLink portal exactly: the
 * SMS the subscriber receives quotes the same charge. Kept server-side so the
 * login page cannot drift from the real subscription.
 */

const FREQUENCY_LABELS = {
  daily: "দিন",
  weekly: "সপ্তাহ",
  monthly: "মাস",
  yearly: "বছর",
};

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

export function getSubscriptionTerms() {
  const price = process.env.APPLINK_SUBSCRIPTION_PRICE_BDT;
  const frequency = process.env.APPLINK_SUBSCRIPTION_FREQUENCY;

  if (typeof price !== "string" || !PRICE_PATTERN.test(price.trim())) return null;
  if (typeof frequency !== "string") return null;

  const normalizedFrequency = frequency.trim().toLowerCase();
  const frequencyLabel = FREQUENCY_LABELS[normalizedFrequency];
  if (!frequencyLabel) return null;

  return {
    priceBdt: price.trim(),
    frequency: normalizedFrequency,
    frequencyLabel,
  };
}
