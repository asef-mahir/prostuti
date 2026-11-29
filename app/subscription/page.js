import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthMode } from "../../lib/applink/index.js";
import { getSubscriptionTerms } from "../../lib/applink/terms.js";
import { normalizeSubscriptionStatus } from "../../lib/applink/subscription.js";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../../lib/auth/session.js";
import { prisma } from "../../lib/prisma.js";
import SubscriptionClient from "./subscription-client.js";

export const metadata = {
  title: "সাবস্ক্রিপশন — PROSTUTI",
  description: "আপনার PROSTUTI AppLink সাবস্ক্রিপশন দেখুন বা বাতিল করুন।",
};

export default async function SubscriptionPage() {
  const cookieStore = await cookies();
  const userId = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!userId) redirect("/login");

  const mode = getAuthMode() === "applink" ? "applink" : "mock";
  let subscription = null;
  let terms = null;

  if (mode === "applink") {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { phoneE164: true },
    });

    if (!user) redirect("/login");

    const state = await prisma.subscriptionState.findUnique({
      where: { phoneE164: user.phoneE164 },
      select: { subscriberId: true, status: true, frequency: true },
    });

    subscription = state
      ? {
          status: normalizeSubscriptionStatus(state.status),
          frequency: state.frequency,
          canCancel: Boolean(state.subscriberId) && normalizeSubscriptionStatus(state.status) !== "UNREGISTERED",
        }
      : null;
    terms = getSubscriptionTerms();
  }

  return (
    <SubscriptionClient
      mode={mode}
      subscription={subscription}
      terms={terms}
    />
  );
}
