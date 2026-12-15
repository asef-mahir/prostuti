import assert from "node:assert/strict";
import test from "node:test";
import { seedQuestions } from "../data/seed-questions.js";
import { fiftiethBcsOmittedQuestionNumbers } from "../data/seed-50th-bcs-questions.js";

test("the BCS seed bank has 161 verified questions", () => {
  assert.equal(seedQuestions.length, 161);
  assert.equal(new Set(seedQuestions.map((question) => question.id)).size, 161);

  for (const question of seedQuestions) {
    assert.equal(question.examTrack, "BCS");
    assert.ok(question.subject);
    assert.equal(typeof question.prompt, "string");
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.correctOptionIndex));
    assert.ok(question.correctOptionIndex >= 0 && question.correctOptionIndex < 4);
    assert.equal(typeof question.explanation, "string");

    assert.equal(question.verified, true);

    if (question.id.startsWith("bcs-50th-")) {
      assert.match(question.sourceNote, /team-verified by user confirmation/);
    } else {
      assert.match(question.sourceNote, /https?:\/\//);
    }
  }

  assert.equal(seedQuestions.filter((question) => question.verified).length, 161);
  assert.equal(seedQuestions.filter((question) => !question.verified).length, 0);
});

test("the new international-affairs and science questions use confirmed sources and answers", () => {
  const questionsById = new Map(seedQuestions.map((question) => [question.id, question]));
  const unAdmission = questionsById.get("bcs-ia-021");
  const virus = questionsById.get("bcs-sci-022");

  assert.equal(unAdmission.subject, "আন্তর্জাতিক বিষয়াবলি");
  assert.equal(unAdmission.options[unAdmission.correctOptionIndex], "১৭ সেপ্টেম্বর ১৯৭৪");
  assert.match(unAdmission.sourceNote, /https:\/\/www\.un\.org\/en\/about-us\/member-states/);

  assert.equal(virus.subject, "সাধারণ বিজ্ঞান");
  assert.match(virus.options[virus.correctOptionIndex], /জীবন্ত পোষক কোষের ভেতরে/);
  assert.match(virus.sourceNote, /https:\/\/openstax\.org\/books\/microbiology\/pages\/6-1-viruses/);
});

test("the 50th BCS import contains the 139 team-confirmed questions and omits the 61 flagged items", () => {
  const fiftiethBcsQuestions = seedQuestions.filter((question) => question.id.startsWith("bcs-50th-"));
  const questionsById = new Map(fiftiethBcsQuestions.map((question) => [question.id, question]));
  const omittedNumbers = new Set(fiftiethBcsOmittedQuestionNumbers);

  assert.equal(fiftiethBcsOmittedQuestionNumbers.length, 61);
  assert.equal(fiftiethBcsQuestions.length, 139);
  assert.ok(fiftiethBcsQuestions.every(({ topic }) => !topic.includes("৫০তম BCS")));
  for (let number = 1; number <= 200; number += 1) {
    const question = questionsById.get(`bcs-50th-${String(number).padStart(3, "0")}`);
    if (omittedNumbers.has(number)) {
      assert.equal(question, undefined, `flagged question ${number} should be omitted`);
    } else {
      assert.ok(question, `missing retained question ${number}`);
      assert.equal(question.verified, true);
    }
  }

  assert.equal(questionsById.get("bcs-50th-110").correctOptionIndex, 3);

  const narration = questionsById.get("bcs-50th-031");
  assert.match(narration.prompt, /Helena said, “I took the laptop home with me\.”/);
  assert.equal(narration.options[narration.correctOptionIndex], "Helena said that she had taken the laptop home with her.");
  assert.match(narration.explanation, /“I” becomes “she”/);
});
