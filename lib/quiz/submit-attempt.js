import { QUIZ_SIZE, isSubmissionExpired } from "./rules.js";
import { evaluateSubmittedAnswers } from "./submission.js";

function failure(status, error) {
  return { status, body: { error } };
}

export async function submitQuizAttempt({ db, attemptId, userId, answers, now = new Date() }) {
  const attempt = await db.quizAttempt.findFirst({
    where: { id: attemptId, userId },
    select: {
      id: true,
      userId: true,
      questionIds: true,
      total: true,
      startedAt: true,
      status: true,
    },
  });

  if (!attempt) return failure(404, "Quiz attempt not found.");
  if (attempt.status === "completed") {
    return { status: 409, body: { error: "This quiz attempt has already been submitted.", alreadyCompleted: true } };
  }
  if (attempt.status === "expired") return failure(410, "The quiz deadline has passed.");
  if (attempt.status !== "in_progress") return failure(409, "This quiz attempt cannot be submitted.");
  if (attempt.total !== QUIZ_SIZE || attempt.questionIds.length !== QUIZ_SIZE) {
    return failure(409, "This quiz attempt is invalid.");
  }

  if (isSubmissionExpired(attempt.startedAt, now)) {
    const expired = await db.quizAttempt.updateMany({
      where: { id: attempt.id, userId, status: "in_progress" },
      data: { status: "expired" },
    });
    if (expired.count === 1) return failure(410, "The quiz deadline has passed.");
    const current = await db.quizAttempt.findFirst({
      where: { id: attempt.id, userId },
      select: { status: true },
    });
    return current?.status === "completed"
      ? { status: 409, body: { error: "This quiz attempt has already been submitted.", alreadyCompleted: true } }
      : failure(410, "The quiz deadline has passed.");
  }

  const questions = await db.question.findMany({
    where: { id: { in: attempt.questionIds } },
    select: {
      id: true,
      prompt: true,
      options: true,
      correctOptionIndex: true,
      explanation: true,
      sourceNote: true,
    },
  });

  const evaluation = evaluateSubmittedAnswers({
    questionIds: attempt.questionIds,
    questions,
    answers,
  });

  if (!evaluation.ok && evaluation.reason !== "invalid_attempt_data") {
    return failure(400, "One or more submitted answers are invalid.");
  }
  if (!evaluation.ok) return failure(500, "Quiz question data is incomplete.");

  const submittedAt = new Date(now);
  if (isSubmissionExpired(attempt.startedAt, submittedAt)) {
    const expired = await db.quizAttempt.updateMany({
      where: { id: attempt.id, userId, status: "in_progress" },
      data: { status: "expired" },
    });
    if (expired.count === 1) return failure(410, "The quiz deadline has passed.");
    const current = await db.quizAttempt.findFirst({
      where: { id: attempt.id, userId },
      select: { status: true },
    });
    return current?.status === "completed"
      ? { status: 409, body: { error: "This quiz attempt has already been submitted.", alreadyCompleted: true } }
      : failure(410, "The quiz deadline has passed.");
  }

  const updated = await db.quizAttempt.updateMany({
    where: {
      id: attempt.id,
      userId,
      status: "in_progress",
      startedAt: attempt.startedAt,
    },
    data: {
      answers: evaluation.normalizedAnswers,
      score: evaluation.score,
      submittedAt,
      status: "completed",
    },
  });

  if (updated.count !== 1) {
    const current = await db.quizAttempt.findFirst({
      where: { id: attempt.id, userId },
      select: { status: true },
    });
    return current?.status === "completed"
      ? { status: 409, body: { error: "This quiz attempt has already been submitted.", alreadyCompleted: true } }
      : failure(409, "This quiz attempt cannot be submitted.");
  }

  return {
    status: 200,
    body: {
      attemptId: attempt.id,
      score: evaluation.score,
      total: attempt.total,
    },
  };
}
