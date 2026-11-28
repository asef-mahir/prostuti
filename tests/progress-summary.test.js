import assert from "node:assert/strict";
import test from "node:test";
import { getProgressSummary } from "../lib/progress/summary.js";

test("progress uses aggregate correct answers over aggregate questions", async () => {
  let query;
  const db = {
    quizAttempt: {
      async aggregate(args) {
        query = args;
        return {
          _count: { _all: 2 },
          _sum: { score: 12, total: 30 },
        };
      },
    },
  };

  const summary = await getProgressSummary(db, "signed-in-user");

  assert.deepEqual(query.where, { userId: "signed-in-user", status: "completed" });
  assert.equal(summary.completedQuizCount, 2);
  assert.equal(summary.totalCorrect, 12);
  assert.equal(summary.totalQuestions, 30);
  assert.equal(summary.overallAccuracyPercent, 40);
  assert.equal(summary.hasAttempts, true);
});

test("a user with no completed attempts gets a zeroed empty summary", async () => {
  const db = {
    quizAttempt: {
      async aggregate() {
        return { _count: { _all: 0 }, _sum: { score: null, total: null } };
      },
    },
  };

  const summary = await getProgressSummary(db, "new-user");

  assert.equal(summary.completedQuizCount, 0);
  assert.equal(summary.totalCorrect, 0);
  assert.equal(summary.totalQuestions, 0);
  assert.equal(summary.overallAccuracyPercent, 0);
  assert.equal(summary.hasAttempts, false);
});

test("progress requires a signed-in user identity", async () => {
  const db = { quizAttempt: { aggregate: async () => ({}) } };

  await assert.rejects(() => getProgressSummary(db, ""), /signed-in user id/i);
});
