import { getAuthMode } from "../../../../../lib/applink/index.js";
import { hasPracticeAccess } from "../../../../../lib/auth/practice-access.js";
import { getSessionUserId } from "../../../../../lib/auth/session.js";
import { readJsonObject } from "../../../../../lib/auth/validation.js";
import { prisma } from "../../../../../lib/prisma.js";
import { checkQuestionAnswer } from "../../../../../lib/questions/question-answer.js";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request, { params }) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to check an answer." }, { status: 401, headers: NO_STORE });
  }

  const { id: questionId } = await params;
  if (typeof questionId !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(questionId)) {
    return Response.json({ error: "Invalid question id." }, { status: 400, headers: NO_STORE });
  }

  const body = await readJsonObject(request);
  if (
    !body ||
    Object.keys(body).some((key) => key !== "selectedOptionIndex") ||
    !Number.isInteger(body.selectedOptionIndex) ||
    body.selectedOptionIndex < 0
  ) {
    return Response.json({ error: "Choose one answer before checking." }, { status: 400, headers: NO_STORE });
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

    const result = await checkQuestionAnswer(prisma, {
      questionId,
      selectedOptionIndex: body.selectedOptionIndex,
    });

    if (result.status === "not_found") {
      return Response.json({ error: "Question not found." }, { status: 404, headers: NO_STORE });
    }
    if (result.status === "invalid_answer") {
      return Response.json({ error: "Choose one of the available options." }, { status: 400, headers: NO_STORE });
    }
    if (result.status !== "ok") {
      return Response.json({ error: "Question data is incomplete." }, { status: 500, headers: NO_STORE });
    }

    return Response.json(result.body, { headers: NO_STORE });
  } catch {
    return Response.json({ error: "Could not check this answer." }, { status: 500, headers: NO_STORE });
  }
}
