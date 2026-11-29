import { getApplinkSubscriptionAdapter, getAuthMode } from "../../../../../lib/applink/index.js";
import { normalizeSubscriptionStatus } from "../../../../../lib/applink/subscription.js";
import { getSessionUserId } from "../../../../../lib/auth/session.js";
import { prisma } from "../../../../../lib/prisma.js";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Cancel the signed-in user's AppLink subscription. The subscriber id comes
 * only from the server-side mirror; callers cannot choose who to unsubscribe.
 */
export async function POST(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to manage your subscription." }, { status: 401, headers: NO_STORE });
  }

  if (getAuthMode() !== "applink") {
    return Response.json(
      { error: "Subscription management is unavailable in mock mode." },
      { status: 503, headers: NO_STORE },
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { phoneE164: true },
    });

    if (!user) {
      return Response.json({ error: "Sign in to manage your subscription." }, { status: 401, headers: NO_STORE });
    }

    const subscription = await prisma.subscriptionState.findUnique({
      where: { phoneE164: user.phoneE164 },
      select: { subscriberId: true, status: true, frequency: true },
    });

    if (!subscription?.subscriberId) {
      return Response.json(
        { error: "Subscription details are unavailable. Contact support to cancel." },
        { status: 409, headers: NO_STORE },
      );
    }

    const currentStatus = normalizeSubscriptionStatus(subscription.status);
    if (currentStatus === "UNREGISTERED") {
      return Response.json(
        { unsubscribed: true, alreadyUnregistered: true, subscriptionStatus: currentStatus },
        { headers: NO_STORE },
      );
    }

    const result = await getApplinkSubscriptionAdapter().unregisterSubscriber({
      subscriberId: subscription.subscriberId,
    });

    if (!result.accepted) {
      return Response.json(
        { error: "AppLink did not accept the cancellation request.", statusCode: result.statusCode },
        { status: 502, headers: NO_STORE },
      );
    }

    const status = normalizeSubscriptionStatus(result.subscriptionStatus);
    if (!status) {
      return Response.json(
        { error: "AppLink did not confirm the subscription status." },
        { status: 502, headers: NO_STORE },
      );
    }

    await prisma.subscriptionState.update({
      where: { phoneE164: user.phoneE164 },
      data: { status },
    });

    if (status !== "UNREGISTERED") {
      return Response.json(
        { error: "AppLink has not confirmed that the subscription is cancelled.", subscriptionStatus: status },
        { status: 409, headers: NO_STORE },
      );
    }

    return Response.json(
      { unsubscribed: true, subscriptionStatus: status },
      { headers: NO_STORE },
    );
  } catch {
    return Response.json(
      { error: "Subscription cancellation is temporarily unavailable." },
      { status: 503, headers: NO_STORE },
    );
  }
}
