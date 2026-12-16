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
    if (!question.verified) continue;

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

test("BCS catalog follows the official 10-subject, 200-mark preliminary structure and reviewed coverage", () => {
  assert.equal(BCS_PRELIMINARY_SUBJECTS.length, 10);
  assert.equal(BCS_PRELIMINARY_SUBJECTS.reduce((sum, subject) => sum + subject.marks, 0), 200);

  const catalog = buildBcsQuestionCatalog(groupSeedTopics(seedQuestions));
  assert.equal(catalog.length, 10);
  assert.deepEqual(
    catalog.map(({ questionCount }) => questionCount),
    [65, 45, 59, 39, 6, 16, 9, 5, 10, 23],
  );
  assert.equal(catalog.reduce((total, subject) => total + subject.questionCount, 0), 277);
  assert.equal(catalog[2].name, "বাংলাদেশ বিষয়াবলি");
  assert.equal(catalog[2].marks, 30);
  const bangladeshTopics = new Map(catalog[2].topics.map(({ topic, questionCount }) => [topic, questionCount]));
  assert.equal(bangladeshTopics.get("সুন্দরবন"), 6);
  assert.equal(bangladeshTopics.get("সংবিধান"), 20);
  assert.equal(bangladeshTopics.get("বাংলাদেশের অর্থনীতি"), 9);
  assert.equal(bangladeshTopics.get("কৃষি"), 2);
  assert.equal(bangladeshTopics.get("মুক্তিযুদ্ধ ও শান্তিচুক্তি"), 7);
  assert.equal(bangladeshTopics.has("নাগরিক অধিকার"), false);
  assert.equal(bangladeshTopics.has("৫০তম BCS"), false);

  const internationalTopics = new Map(catalog[3].topics.map(({ topic, questionCount }) => [topic, questionCount]));
  assert.equal(internationalTopics.get("জাতিসংঘ"), 3);
  assert.equal(internationalTopics.get("জলবায়ু কূটনীতি"), 5);
  assert.equal(internationalTopics.get("আন্তর্জাতিক নিরাপত্তা"), 7);
  assert.equal(internationalTopics.get("BRICS"), 2);
  assert.equal(internationalTopics.has("৫০তম BCS"), false);

  const scienceTopics = new Map(catalog[5].topics.map(({ topic, questionCount }) => [topic, questionCount]));
  assert.equal(scienceTopics.get("ভাইরাস"), 2);
  assert.equal(scienceTopics.get("জীববিজ্ঞান"), 3);
  assert.equal(scienceTopics.has("৫০তম BCS"), false);
  assert.ok(catalog.every(({ topics }) => topics.every(({ topic }) => topic !== "৫০তম BCS")));
  assert.equal(catalog.filter((subject) => subject.questionCount === 0).length, 0);
});

test("topic labels group into browsable topics without changing source labels", () => {
  assert.equal(getQuestionTopicGroup("সংবিধান — রাষ্ট্রভাষা"), "সংবিধান");
  assert.equal(getQuestionTopicGroup("বিশ্ব ঐতিহ্য — সুন্দরবনের অন্তর্ভুক্তির বছর"), "সুন্দরবন");
  assert.equal(getQuestionTopicGroup("পরিবেশ — মানদণ্ড (ix)-এর পরিবেশগত প্রক্রিয়া"), "সুন্দরবন");
  assert.equal(getQuestionTopicGroup("বাংলাদেশ বিষয়াবলি"), "বাংলাদেশ বিষয়াবলি");
  assert.equal(getQuestionTopicGroup("বাংলা ব্যাকরণ — সন্ধি"), "বাংলা ব্যাকরণ");
  assert.equal(getQuestionTopicGroup("English Literature — Romantic Poetry"), "English Literature");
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
