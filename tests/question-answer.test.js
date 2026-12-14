import assert from "node:assert/strict";
import test from "node:test";
import { checkQuestionAnswer } from "../lib/questions/question-answer.js";

function makeDb(question) {
  let query;
  return {
    question: {
      async findFirst(input) {
        query = input;
        return question;
      },
    },
    getQuery() {
      return query;
    },
  };
}

test("answer check returns the correct option and explanation only after a selected option is submitted", async () => {
  const db = makeDb({
    id: "bcs-ba-001",
    options: ["বাংলা", "ইংরেজি", "আরবি", "উর্দু"],
    correctOptionIndex: 0,
    explanation: "সংবিধানের ৩ অনুচ্ছেদে রাষ্ট্রভাষা বাংলা বলা হয়েছে।",
    sourceNote: "সরকারি সংবিধান পাঠ",
  });

  const result = await checkQuestionAnswer(db, {
    questionId: "bcs-ba-001",
    selectedOptionIndex: 1,
  });

  assert.deepEqual(db.getQuery().where, {
    id: "bcs-ba-001",
    examTrack: "BCS",
    verified: true,
  });
  assert.deepEqual(result, {
    status: "ok",
    body: {
      questionId: "bcs-ba-001",
      selectedOptionIndex: 1,
      correctOptionIndex: 0,
      isCorrect: false,
      explanation: "সংবিধানের ৩ অনুচ্ছেদে রাষ্ট্রভাষা বাংলা বলা হয়েছে।",
      sourceNote: "সরকারি সংবিধান পাঠ",
    },
  });
});

test("answer check rejects unverified or non-BCS questions as not found", async () => {
  const db = makeDb(null);

  const result = await checkQuestionAnswer(db, {
    questionId: "unverified-question",
    selectedOptionIndex: 0,
  });

  assert.deepEqual(result, { status: "not_found" });
});

test("answer check rejects an option index outside the question options", async () => {
  const db = makeDb({
    id: "bcs-ba-001",
    options: ["ক", "খ"],
    correctOptionIndex: 0,
    explanation: "ব্যাখ্যা",
    sourceNote: null,
  });

  const result = await checkQuestionAnswer(db, {
    questionId: "bcs-ba-001",
    selectedOptionIndex: 2,
  });

  assert.deepEqual(result, { status: "invalid_answer" });
});

test("answer check fails closed for incomplete verified question data", async () => {
  const db = makeDb({
    id: "bcs-ba-001",
    options: ["ক", "খ"],
    correctOptionIndex: 4,
    explanation: "ব্যাখ্যা",
    sourceNote: null,
  });

  const result = await checkQuestionAnswer(db, {
    questionId: "bcs-ba-001",
    selectedOptionIndex: 0,
  });

  assert.deepEqual(result, { status: "invalid_question" });
});
