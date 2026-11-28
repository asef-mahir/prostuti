import assert from "node:assert/strict";
import test from "node:test";
import { evaluateSubmittedAnswers } from "../lib/quiz/submission.js";
import { QUIZ_DURATION_SECONDS, NETWORK_GRACE_SECONDS, isSubmissionExpired } from "../lib/quiz/rules.js";

function makeQuestions() {
  return Array.from({ length: 10 }, (_, index) => ({
    id: `q-${index}`,
    prompt: `Question ${index}`,
    options: ["A", "B", "C", "D"],
    correctOptionIndex: index % 4,
    explanation: `Explanation ${index}`,
    sourceNote: "Verified source",
  }));
}

test("server scoring counts unanswered questions as incorrect", () => {
  const questions = makeQuestions();
  const result = evaluateSubmittedAnswers({
    questionIds: questions.map(({ id }) => id),
    questions,
    answers: [
      { questionId: "q-0", selectedOptionIndex: 0 },
      { questionId: "q-1", selectedOptionIndex: 3 },
    ],
  });

  assert.equal(result.ok, true);
  assert.equal(result.score, 1);
  assert.equal(result.results.length, 10);
  assert.equal(result.results[0].isCorrect, true);
  assert.equal(result.results[1].isCorrect, false);
  assert.equal(result.results[2].selectedOptionIndex, null);
  assert.equal(result.results[2].isCorrect, false);
});

test("server scoring rejects answers outside the attempt and duplicate answers", () => {
  const questions = makeQuestions();
  const questionIds = questions.map(({ id }) => id);

  assert.equal(
    evaluateSubmittedAnswers({
      questionIds,
      questions,
      answers: [{ questionId: "not-in-attempt", selectedOptionIndex: 0 }],
    }).reason,
    "invalid_answer",
  );
  assert.equal(
    evaluateSubmittedAnswers({
      questionIds,
      questions,
      answers: [
        { questionId: "q-0", selectedOptionIndex: 0 },
        { questionId: "q-0", selectedOptionIndex: 1 },
      ],
    }).reason,
    "invalid_answer",
  );
});

test("server scoring rejects invalid option values and client correctness fields", () => {
  const questions = makeQuestions();
  const questionIds = questions.map(({ id }) => id);

  assert.equal(
    evaluateSubmittedAnswers({
      questionIds,
      questions,
      answers: [{ questionId: "q-0", selectedOptionIndex: 4 }],
    }).reason,
    "invalid_answer",
  );
  assert.equal(
    evaluateSubmittedAnswers({
      questionIds,
      questions,
      answers: [{ questionId: "q-0", selectedOptionIndex: 0, isCorrect: true }],
    }).reason,
    "invalid_answer",
  );
});

test("submission deadline includes the documented network grace", () => {
  const startedAt = new Date("2026-01-01T00:00:00.000Z");
  const graceDeadline = startedAt.getTime() + (QUIZ_DURATION_SECONDS + NETWORK_GRACE_SECONDS) * 1000;

  assert.equal(isSubmissionExpired(startedAt, new Date(graceDeadline)), false);
  assert.equal(isSubmissionExpired(startedAt, new Date(graceDeadline + 1)), true);
});
