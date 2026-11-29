import { getSessionUserId } from "../../../lib/auth/session.js";
import { getAuthMode } from "../../../lib/applink/index.js";
import { normalizeSubscriptionStatus } from "../../../lib/applink/subscription.js";
import { prisma } from "../../../lib/prisma.js";
import { getProgressSummary } from "../../../lib/progress/summary.js";

export async function GET(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to view progress." }, { status: 401 });
  }

  try {
    const summary = await getProgressSummary(prisma, userId);
    let subscriptionStatus = null;

    if (getAuthMode() === "applink") {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { phoneE164: true },
      });
      const subscription = user
        ? await prisma.subscriptionState.findUnique({
            where: { phoneE164: user.phoneE164 },
            select: { status: true },
          })
        : null;
      subscriptionStatus = normalizeSubscriptionStatus(subscription?.status);
    }

    return Response.json(
      { ...summary, subscriptionStatus },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Could not load progress." }, { status: 500 });
  }
}
