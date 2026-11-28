import { getSessionUserId } from "../../../../../lib/auth/session.js";
import { readJsonObject } from "../../../../../lib/auth/validation.js";
import { prisma } from "../../../../../lib/prisma.js";
import { submitQuizAttempt } from "../../../../../lib/quiz/submit-attempt.js";

export async function POST(request, { params }) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to submit this quiz." }, { status: 401 });
  }

  const { id: attemptId } = await params;
  if (typeof attemptId !== "string" || attemptId.length === 0 || attemptId.length > 100) {
    return Response.json({ error: "Invalid attempt id." }, { status: 400 });
  }

  const body = await readJsonObject(request);
  if (!body || !Array.isArray(body.answers)) {
    return Response.json({ error: "Answers must be provided as an array." }, { status: 400 });
  }

  try {
    const result = await submitQuizAttempt({
      db: prisma,
      attemptId,
      userId,
      answers: body.answers,
    });

    return Response.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Could not submit this quiz." }, { status: 500 });
  }
}
