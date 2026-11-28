import assert from "node:assert/strict";
import test from "node:test";
import { submitQuizAttempt } from "../lib/quiz/submit-attempt.js";

function makeFixture({ ownerId = "signed-in-user", status = "in_progress", startedAt = new Date(Date.now() - 1000), updateCount = 1 } = {}) {
  const questionIds = Array.from({ length: 10 }, (_, index) => `question-${index}`);
  const attempt = {
    id: "attempt-1",
    userId: ownerId,
    questionIds,
    total: 10,
    startedAt,
    status,
  };
  const questions = questionIds.map((id, index) => ({
    id,
    prompt: `Question ${index}`,
    options: ["A", "B", "C", "D"],
    correctOptionIndex: index % 4,
    explanation: `Explanation ${index}`,
    sourceNote: "Verified source",
  }));
  const calls = { ownerFilters: [], updateData: null };
  const db = {
    quizAttempt: {
      async findFirst({ where }) {
        calls.ownerFilters.push(where.userId);
        return where.id === attempt.id && where.userId === attempt.userId ? attempt : null;
      },
      async updateMany({ where, data }) {
        calls.updateData = data;
        if (updateCount !== 1 || where.userId !== attempt.userId || where.status !== attempt.status) {
          return { count: 0 };
        }
        Object.assign(attempt, data);
        return { count: 1 };
      },
    },
    question: {
      async findMany() {
        return questions;
      },
    },
  };

  return { attempt, calls, db, questionIds };
}

test("submission ignores a client score and persists the server-calculated score", async () => {
  const fixture = makeFixture();
  const requestBody = {
    userId: "attacker-controlled-user",
    score: 10,
    answers: [{ questionId: "question-0", selectedOptionIndex: 0 }],
  };

  const result = await submitQuizAttempt({
    db: fixture.db,
    attemptId: "attempt-1",
    userId: "signed-in-user",
    answers: requestBody.answers,
  });

  assert.equal(result.status, 200);
  assert.equal(result.body.score, 1);
  assert.equal(result.body.total, 10);
  assert.equal(fixture.calls.ownerFilters[0], "signed-in-user");
  assert.equal(fixture.calls.updateData.score, 1);
  assert.deepEqual(fixture.calls.updateData.answers, requestBody.answers);
  assert.equal(fixture.attempt.status, "completed");
  assert.equal(Object.hasOwn(result.body, "results"), false);
});

test("a user cannot submit another user's attempt", async () => {
  const fixture = makeFixture();
  const result = await submitQuizAttempt({
    db: fixture.db,
    attemptId: "attempt-1",
    userId: "different-user",
    answers: [],
  });

  assert.equal(result.status, 404);
  assert.equal(fixture.calls.updateData, null);
});

test("duplicate submissions and concurrent final writes are rejected", async () => {
  const completedFixture = makeFixture({ status: "completed" });
  const duplicate = await submitQuizAttempt({
    db: completedFixture.db,
    attemptId: "attempt-1",
    userId: "signed-in-user",
    answers: [],
  });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.alreadyCompleted, true);

  const raceFixture = makeFixture({ updateCount: 0 });
  const race = await submitQuizAttempt({
    db: raceFixture.db,
    attemptId: "attempt-1",
    userId: "signed-in-user",
    answers: [],
  });
  assert.equal(race.status, 409);
  assert.notEqual(race.body.alreadyCompleted, true);
});

test("late submissions expire the attempt", async () => {
  const fixture = makeFixture({ startedAt: new Date("2026-01-01T00:00:00.000Z") });
  const result = await submitQuizAttempt({
    db: fixture.db,
    attemptId: "attempt-1",
    userId: "signed-in-user",
    answers: [],
    now: new Date("2026-01-01T00:03:00.001Z"),
  });

  assert.equal(result.status, 410);
  assert.equal(fixture.attempt.status, "expired");
});
