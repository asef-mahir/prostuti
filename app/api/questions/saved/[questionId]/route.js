import { getAuthMode } from "../../../../../lib/applink/index.js";
import { hasPracticeAccess } from "../../../../../lib/auth/practice-access.js";
import { getSessionUserId } from "../../../../../lib/auth/session.js";
import { prisma } from "../../../../../lib/prisma.js";
import { removeSavedQuestion } from "../../../../../lib/questions/saved-questions.js";

const NO_STORE = { "Cache-Control": "no-store" };

export async function DELETE(request, { params }) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to remove saved questions." }, { status: 401, headers: NO_STORE });
  }

  const { questionId } = await params;
  if (typeof questionId !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(questionId)) {
    return Response.json({ error: "Invalid question id." }, { status: 400, headers: NO_STORE });
  }

  try {
    const allowed = await hasPracticeAccess({
      db: prisma,
      userId,
      authMode: getAuthMode(),
    });
    if (!allowed) {
      return Response.json({ error: "An active subscription is required." }, { status: 402, headers: NO_STORE });
    }

    const result = await removeSavedQuestion(prisma, { userId, questionId });
    return Response.json({ saved: false, removed: result.removed }, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "Could not remove this saved question." }, { status: 500, headers: NO_STORE });
  }
}
