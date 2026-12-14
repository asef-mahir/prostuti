import { getAuthMode } from "../../../../lib/applink/index.js";
import { hasPracticeAccess } from "../../../../lib/auth/practice-access.js";
import { getSessionUserId } from "../../../../lib/auth/session.js";
import { readJsonObject } from "../../../../lib/auth/validation.js";
import { prisma } from "../../../../lib/prisma.js";
import { listSavedQuestions, saveVerifiedQuestion } from "../../../../lib/questions/saved-questions.js";

const NO_STORE = { "Cache-Control": "no-store" };

async function getAuthorizedUser(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return { response: Response.json({ error: "Sign in to view saved questions." }, { status: 401, headers: NO_STORE }) };
  }

  const allowed = await hasPracticeAccess({
    db: prisma,
    userId,
    authMode: getAuthMode(),
  });
  if (!allowed) {
    return { response: Response.json({ error: "An active subscription is required." }, { status: 402, headers: NO_STORE }) };
  }

  return { userId };
}

export async function GET(request) {
  try {
    const access = await getAuthorizedUser(request);
    if (access.response) return access.response;

    const questions = await listSavedQuestions(prisma, access.userId);
    return Response.json({ questions }, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "Could not load saved questions." }, { status: 500, headers: NO_STORE });
  }
}

export async function POST(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to save questions." }, { status: 401, headers: NO_STORE });
  }

  const body = await readJsonObject(request);
  if (
    !body ||
    Object.keys(body).some((key) => key !== "questionId") ||
    typeof body.questionId !== "string" ||
    !/^[A-Za-z0-9_-]{1,100}$/.test(body.questionId)
  ) {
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

    const result = await saveVerifiedQuestion(prisma, { userId, questionId: body.questionId });
    if (result.status === "not_found") {
      return Response.json({ error: "Verified question not found." }, { status: 404, headers: NO_STORE });
    }

    return Response.json({ saved: true }, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "Could not save this question." }, { status: 500, headers: NO_STORE });
  }
}
