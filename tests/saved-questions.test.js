import assert from "node:assert/strict";
import test from "node:test";
import {
  listSavedQuestions,
  removeSavedQuestion,
  saveVerifiedQuestion,
} from "../lib/questions/saved-questions.js";

test("saving uses the verified BCS question and a user/question unique key", async () => {
  const calls = {};
  const db = {
    question: {
      async findFirst(input) {
        calls.questionWhere = input.where;
        return { id: "bcs-ba-001" };
      },
    },
    savedQuestion: {
      async upsert(input) {
        calls.upsert = input;
      },
    },
  };

  const result = await saveVerifiedQuestion(db, {
    userId: "session-user",
    questionId: "bcs-ba-001",
  });

  assert.deepEqual(calls.questionWhere, {
    id: "bcs-ba-001",
    examTrack: "BCS",
    verified: true,
  });
  assert.deepEqual(calls.upsert.where, {
    userId_questionId: { userId: "session-user", questionId: "bcs-ba-001" },
  });
  assert.deepEqual(calls.upsert.create, {
    userId: "session-user",
    questionId: "bcs-ba-001",
  });
  assert.deepEqual(calls.upsert.update, {});
  assert.deepEqual(result, { status: "saved" });
});

test("unverified or non-BCS questions cannot be saved", async () => {
  let upsertCalled = false;
  const db = {
    question: { async findFirst() { return null; } },
    savedQuestion: { async upsert() { upsertCalled = true; } },
  };

  const result = await saveVerifiedQuestion(db, { userId: "user-1", questionId: "question-1" });
  assert.deepEqual(result, { status: "not_found" });
  assert.equal(upsertCalled, false);
});

test("saved question list is scoped to the user and returns no answer-key fields", async () => {
  let query;
  const savedAt = new Date("2026-12-14T12:00:00.000Z");
  const db = {
    savedQuestion: {
      async findMany(input) {
        query = input;
        return [{
          savedAt,
          question: {
            id: "bcs-ba-001",
            subject: "বাংলাদেশ বিষয়াবলি",
            topic: "সংবিধান",
            prompt: "রাষ্ট্রভাষা কী?",
            options: ["বাংলা", "ইংরেজি"],
          },
        }];
      },
    },
  };

  const result = await listSavedQuestions(db, "session-user");

  assert.deepEqual(query.where, {
    userId: "session-user",
    question: { examTrack: "BCS", verified: true },
  });
  assert.deepEqual(query.select.question.select, {
    id: true,
    subject: true,
    topic: true,
    prompt: true,
    options: true,
  });
  assert.deepEqual(result, [{
    id: "bcs-ba-001",
    subject: "বাংলাদেশ বিষয়াবলি",
    topic: "সংবিধান",
    prompt: "রাষ্ট্রভাষা কী?",
    options: ["বাংলা", "ইংরেজি"],
    savedAt,
    isSaved: true,
  }]);
  assert.equal("correctOptionIndex" in result[0], false);
  assert.equal("explanation" in result[0], false);
});

test("removal is restricted to the session user's saved question", async () => {
  let where;
  const db = {
    savedQuestion: {
      async deleteMany(input) {
        where = input.where;
        return { count: 1 };
      },
    },
  };

  const result = await removeSavedQuestion(db, {
    userId: "session-user",
    questionId: "bcs-ba-001",
  });

  assert.deepEqual(where, { userId: "session-user", questionId: "bcs-ba-001" });
  assert.deepEqual(result, { removed: true });
});
