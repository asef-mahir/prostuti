import { getSessionUserId } from "../../../lib/auth/session.js";
import { prisma } from "../../../lib/prisma.js";
import { getProgressSummary } from "../../../lib/progress/summary.js";

export async function GET(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to view progress." }, { status: 401 });
  }

  try {
    const summary = await getProgressSummary(prisma, userId);
    return Response.json(summary, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not load progress." }, { status: 500 });
  }
}
