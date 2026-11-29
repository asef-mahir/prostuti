import { randomInt } from "node:crypto";
import { getSessionUserId } from "../../../../lib/auth/session.js";
import { getAuthMode } from "../../../../lib/applink/index.js";
import { canUseService } from "../../../../lib/applink/subscription.js";
import { prisma } from "../../../../lib/prisma.js";
import { QUIZ_SIZE } from "../../../../lib/quiz/rules.js";

function chooseRandomQuestions(questions, count) {
  const shuffled = [...questions];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled.slice(0, count);
}

export async function POST(request) {
  const userId = getSessionUserId(request);
  if (!userId) {
    return Response.json({ error: "Sign in to start a quiz." }, { status: 401 });
  }

  try {
    if (getAuthMode() === "applink") {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { phoneE164: true },
      });

      if (!user) {
        return Response.json({ error: "Sign in to start a quiz." }, { status: 401 });
      }

      const subscription = await prisma.subscriptionState.findUnique({
        where: { phoneE164: user.phoneE164 },
        select: { status: true },
      });

      if (!subscription || !canUseService(subscription.status)) {
        return Response.json(
          { error: "Your subscription is not active." },
          { status: 402 },
        );
      }
    }

    const verifiedQuestions = await prisma.question.findMany({
      where: { examTrack: "BCS", verified: true },
      select: { id: true, prompt: true, options: true },
    });

    if (verifiedQuestions.length < QUIZ_SIZE) {
      return Response.json({ error: "There are not enough verified questions to start a quiz." }, { status: 503 });
    }

    const selectedQuestions = chooseRandomQuestions(verifiedQuestions, QUIZ_SIZE);
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId,
        questionIds: selectedQuestions.map((question) => question.id),
        answers: {},
        total: QUIZ_SIZE,
        startedAt: new Date(),
        status: "in_progress",
      },
      select: { id: true, startedAt: true },
    });

    return Response.json(
      {
        attemptId: attempt.id,
        startedAt: attempt.startedAt.toISOString(),
        questions: selectedQuestions.map(({ id, prompt, options }) => ({ id, prompt, options })),
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Could not start a quiz." }, { status: 500 });
  }
}
