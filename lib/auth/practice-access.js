import { canUseService } from "../applink/subscription.js";

export async function hasPracticeAccess({ db, userId, authMode }) {
  if (!userId) return false;
  if (authMode !== "applink") return true;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { phoneE164: true },
  });
  if (!user) return false;

  const subscription = await db.subscriptionState.findUnique({
    where: { phoneE164: user.phoneE164 },
    select: { status: true },
  });

  return Boolean(subscription && canUseService(subscription.status));
}
