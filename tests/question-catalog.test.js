import assert from "node:assert/strict";
import test from "node:test";
import { seedQuestions } from "../data/seed-questions.js";
import {
  BCS_PRELIMINARY_SUBJECTS,
  buildBcsQuestionCatalog,
  getQuestionTopicGroup,
} from "../lib/questions/bcs-syllabus.js";
import { listVerifiedTopicQuestions } from "../lib/questions/question-list.js";

function groupSeedTopics(questions) {
  const rows = new Map();

  for (const question of questions) {
    const key = `${question.subject}\u0000${question.topic}`;
    const row = rows.get(key) ?? {
      subject: question.subject,
      topic: question.topic,
      _count: { _all: 0 },
    };
    row._count._all += 1;
    rows.set(key, row);
  }

  return [...rows.values()];
}

test("BCS catalog follows the official 10-subject, 200-mark preliminary structure", () => {
  assert.equal(BCS_PRELIMINARY_SUBJECTS.length, 10);
  assert.equal(BCS_PRELIMINARY_SUBJECTS.reduce((sum, subject) => sum + subject.marks, 0), 200);

  const catalog = buildBcsQuestionCatalog(groupSeedTopics(seedQuestions));
  assert.equal(catalog.length, 10);
  assert.equal(catalog[2].name, "বাংলাদেশ বিষয়াবলি");
  assert.equal(catalog[2].marks, 30);
  assert.equal(catalog[2].questionCount, 20);
  assert.deepEqual(
    catalog[2].topics.map(({ topic, questionCount }) => ({ topic, questionCount })),
    [
      { topic: "সংবিধান", questionCount: 15 },
      { topic: "সুন্দরবন", questionCount: 5 },
    ],
  );
  assert.ok(catalog.filter((subject) => subject.questionCount === 0).length === 9);
});

test("topic labels group into browsable topics without changing source labels", () => {
  assert.equal(getQuestionTopicGroup("সংবিধান — রাষ্ট্রভাষা"), "সংবিধান");
  assert.equal(getQuestionTopicGroup("বিশ্ব ঐতিহ্য — সুন্দরবনের অন্তর্ভুক্তির বছর"), "সুন্দরবন");
  assert.equal(getQuestionTopicGroup("পরিবেশ — মানদণ্ড (ix)-এর পরিবেশগত প্রক্রিয়া"), "সুন্দরবন");
  assert.equal(getQuestionTopicGroup("বাংলাদেশ বিষয়াবলি"), "বাংলাদেশ বিষয়াবলি");
});

test("verified topic listing paginates and selects no answer or explanation fields", async () => {
  let query;
  let savedQuery;
  const db = {
    question: {
      async groupBy() {
        return [
          { topic: "সংবিধান — রাষ্ট্রভাষা", _count: { _all: 1 } },
          { topic: "সংবিধান — জাতীয় সংগীত", _count: { _all: 1 } },
          { topic: "পরিবেশ — সুন্দরবনের বাস্তুতন্ত্র", _count: { _all: 1 } },
        ];
      },
      async findMany(input) {
        query = input;
        return [
          { id: "q-1", subject: "বাংলাদেশ বিষয়াবলি", prompt: "প্রশ্ন ১", options: ["ক", "খ"], topic: "সংবিধান — রাষ্ট্রভাষা" },
          { id: "q-2", subject: "বাংলাদেশ বিষয়াবলি", prompt: "প্রশ্ন ২", options: ["ক", "খ"], topic: "সংবিধান — জাতীয় সংগীত" },
          { id: "q-3", subject: "বাংলাদেশ বিষয়াবলি", prompt: "প্রশ্ন ৩", options: ["ক", "খ"], topic: "সংবিধান — রাজধানী" },
        ];
      },
    },
    savedQuestion: {
      async findMany(input) {
        savedQuery = input;
        return [{ questionId: "q-2" }];
      },
    },
  };

  const result = await listVerifiedTopicQuestions(db, {
    userId: "user-7",
    subject: "বাংলাদেশ বিষয়াবলি",
    topicGroup: "সংবিধান",
    limit: 2,
    after: "q-0",
  });

  assert.equal(result.questions.length, 2);
  assert.equal(result.nextCursor, "q-2");
  assert.deepEqual(query.where, {
    examTrack: "BCS",
    verified: true,
    subject: "বাংলাদেশ বিষয়াবলি",
    topic: { in: ["সংবিধান — রাষ্ট্রভাষা", "সংবিধান — জাতীয় সংগীত"] },
    id: { gt: "q-0" },
  });
  assert.deepEqual(query.select, {
    id: true,
    subject: true,
    prompt: true,
    options: true,
    topic: true,
  });
  assert.equal("correctOptionIndex" in result.questions[0], false);
  assert.equal("explanation" in result.questions[0], false);
  assert.equal(result.questions[0].isSaved, false);
  assert.equal(result.questions[1].isSaved, true);
  assert.deepEqual(savedQuery.where, {
    userId: "user-7",
    questionId: { in: ["q-1", "q-2"] },
  });
});

test("an empty verified topic returns an empty page without querying question details", async () => {
  let findManyCalled = false;
  const db = {
    question: {
      async groupBy() {
        return [{ topic: "সংবিধান — রাষ্ট্রভাষা", _count: { _all: 1 } }];
      },
      async findMany() {
        findManyCalled = true;
        return [];
      },
    },
  };

  const result = await listVerifiedTopicQuestions(db, {
    userId: "user-7",
    subject: "বাংলাদেশ বিষয়াবলি",
    topicGroup: "কম্পিউটার",
    limit: 10,
  });

  assert.deepEqual(result, { questions: [], nextCursor: null });
  assert.equal(findManyCalled, false);
});
