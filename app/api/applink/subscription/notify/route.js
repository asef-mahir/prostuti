import { timingSafeEqual } from "node:crypto";
import {
  parseSubscriptionNotification,
  redactApplinkSecrets,
} from "../../../../../lib/applink/subscription.js";
import { readJsonObject } from "../../../../../lib/auth/validation.js";
import { prisma } from "../../../../../lib/prisma.js";

const NO_STORE = { "Cache-Control": "no-store" };
const ACKNOWLEDGED = { statusCode: "S1000", statusDetail: "Success" };

/**
 * An unconfigured password fails closed: the callback is public, so accepting
 * anything until credentials arrive would let a stranger rewrite status.
 */
function applinkPasswordConfigured() {
  const expected = process.env.APPLINK_PASSWORD;
  return typeof expected === "string" && expected.length > 0;
}

/**
 * The body carries our own AppLink API password. Compare it in constant time
 * and never let it reach a log, a response or the rest of the handler.
 */
function passwordMatches(provided) {
  const expected = process.env.APPLINK_PASSWORD;
  if (typeof expected !== "string" || expected.length === 0) return false;
  if (typeof provided !== "string") return false;

  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  if (providedBytes.length !== expectedBytes.length) return false;

  return timingSafeEqual(providedBytes, expectedBytes);
}

/**
 * AppLink subscriber notification: the authoritative source of subscription
 * state. Returns S1000 on success so the platform stops retrying.
 */
export async function POST(request) {
  const body = await readJsonObject(request);
  if (!body) {
    return Response.json(
      { statusCode: "E1312", statusDetail: "Invalid request" },
      { status: 400, headers: NO_STORE },
    );
  }

  if (!applinkPasswordConfigured()) {
    return Response.json(
      { statusCode: "E1603", statusDetail: "Temporary system error" },
      { status: 503, headers: NO_STORE },
    );
  }

  if (!passwordMatches(body.password)) {
    return Response.json(
      { statusCode: "E1313", statusDetail: "Authentication failed" },
      { status: 401, headers: NO_STORE },
    );
  }

  const notification = parseSubscriptionNotification(redactApplinkSecrets(body));
  if (!notification) {
    // Acknowledge payloads we cannot map, such as a masked subscriber id.
    return Response.json(ACKNOWLEDGED, { headers: NO_STORE });
  }

  try {
    const existingSubscription = await prisma.subscriptionState.findUnique({
      where: { subscriberId: notification.subscriberId },
      select: { phoneE164: true },
    });
    const phoneE164 = notification.phoneE164 ?? existingSubscription?.phoneE164;

    if (!phoneE164) {
      // A masked callback can only be mapped after OTP verify stored the exact
      // subscriberId. Acknowledge it rather than guessing a user's identity.
      return Response.json(ACKNOWLEDGED, { headers: NO_STORE });
    }

    await prisma.subscriptionState.upsert({
      where: { phoneE164 },
      update: {
        subscriberId: notification.subscriberId,
        status: notification.status,
        frequency: notification.frequency ?? undefined,
      },
      create: {
        phoneE164,
        subscriberId: notification.subscriberId,
        status: notification.status,
        frequency: notification.frequency,
      },
    });
  } catch {
    return Response.json(
      { statusCode: "E1603", statusDetail: "Temporary system error" },
      { status: 503, headers: NO_STORE },
    );
  }

  return Response.json(ACKNOWLEDGED, { headers: NO_STORE });
}
