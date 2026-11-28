export const QUIZ_SIZE = 10;
export const QUESTION_TARGET_SECONDS = 15;
export const QUIZ_DURATION_SECONDS = QUIZ_SIZE * QUESTION_TARGET_SECONDS;
export const NETWORK_GRACE_SECONDS = 10;

export function getTimerAction({
  questionSecondsLeft,
  attemptSecondsLeft,
  questionIndex,
  questionCount,
}) {
  if (attemptSecondsLeft <= 0) return "submit";
  if (questionSecondsLeft > 0) return "wait";
  return questionIndex >= questionCount - 1 ? "submit" : "advance";
}

export function isSubmissionExpired(startedAt, now = new Date()) {
  const startedAtMs = startedAt instanceof Date ? startedAt.getTime() : NaN;
  const nowMs = now instanceof Date ? now.getTime() : Number(now);

  if (!Number.isFinite(startedAtMs) || !Number.isFinite(nowMs)) return true;

  const deadlineMs =
    startedAtMs + (QUIZ_DURATION_SECONDS + NETWORK_GRACE_SECONDS) * 1000;

  return nowMs > deadlineMs;
}
