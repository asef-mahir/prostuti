import assert from "node:assert/strict";
import test from "node:test";
import { seedQuestions } from "../data/seed-questions.js";
import {
  fiftiethBcsOmittedQuestionNumbers,
  fiftiethBcsReviewQuestionNumbers,
  fiftiethBcsReviewQuestions,
} from "../data/seed-50th-bcs-questions.js";

test("the active BCS seed bank has 277 verified questions", () => {
  assert.equal(seedQuestions.length, 277);
  assert.equal(new Set(seedQuestions.map((question) => question.id)).size, 277);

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
      assert.match(question.sourceNote, /team-verified by user confirmation|User-finalized/);
    } else {
      assert.match(question.sourceNote, /https?:\/\//);
    }
  }

  assert.equal(seedQuestions.filter((question) => question.verified).length, 277);
  assert.equal(seedQuestions.filter((question) => !question.verified).length, 0);
});

test("the 45th/46th BCS batch retains 118 checked items and applies corrected keys", () => {
  const questions = seedQuestions.filter(({ id }) => id.startsWith("bcs-45-46-"));
  const questionsById = new Map(questions.map((question) => [question.id, question]));

  assert.equal(questions.length, 118);
  assert.deepEqual(
    questions.map(({ id }) => id),
    Array.from({ length: 120 }, (_, index) => index + 1)
      .filter((number) => number !== 78 && number !== 112)
      .map((number) => `bcs-45-46-${String(number).padStart(3, "0")}`),
  );
  assert.equal(questionsById.has("bcs-45-46-078"), false);
  assert.equal(questionsById.has("bcs-45-46-112"), false);

  const arrogant = questionsById.get("bcs-45-46-035");
  assert.equal(arrogant.options[arrogant.correctOptionIndex], "pretentious");
  assert.match(arrogant.sourceNote, /Checked answer D is used instead of the archive key A/);

  const following = questionsById.get("bcs-45-46-080");
  assert.equal(following.options[following.correctOptionIndex], "preposition");
  assert.match(following.sourceNote, /Checked answer D is used instead of the archive key C/);

  assert.ok(questions.every(({ sourceNote, verified }) => verified && /not an official BPSC answer key/.test(sourceNote)));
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

test("the active 50th BCS seed has 137 retained questions, omits 61 flagged items, and parks Q141/Q150", () => {
  const fiftiethBcsQuestions = seedQuestions.filter((question) => question.id.startsWith("bcs-50th-"));
  const questionsById = new Map(fiftiethBcsQuestions.map((question) => [question.id, question]));
  const omittedNumbers = new Set(fiftiethBcsOmittedQuestionNumbers);
  const reviewNumbers = new Set(fiftiethBcsReviewQuestionNumbers);
  const reviewQuestionsById = new Map(fiftiethBcsReviewQuestions.map((question) => [question.id, question]));

  assert.equal(fiftiethBcsOmittedQuestionNumbers.length, 61);
  assert.equal(fiftiethBcsReviewQuestionNumbers.length, 2);
  assert.equal(fiftiethBcsQuestions.length, 137);
  assert.equal(fiftiethBcsReviewQuestions.length, 2);
  assert.ok(fiftiethBcsQuestions.every(({ topic }) => !topic.includes("৫০তম BCS")));
  for (let number = 1; number <= 200; number += 1) {
    const question = questionsById.get(`bcs-50th-${String(number).padStart(3, "0")}`);
    if (omittedNumbers.has(number) || reviewNumbers.has(number)) {
      assert.equal(question, undefined, `flagged question ${number} should be omitted`);
    } else {
      assert.ok(question, `missing retained question ${number}`);
      assert.equal(question.verified, true);
    }
  }
  assert.deepEqual(
    fiftiethBcsReviewQuestionNumbers.map((number) => `bcs-50th-${String(number).padStart(3, "0")}`),
    ["bcs-50th-141", "bcs-50th-150"],
  );
  assert.ok(fiftiethBcsReviewQuestions.every(({ verified }) => verified));
  assert.equal(reviewQuestionsById.size, 2);

  assert.equal(questionsById.get("bcs-50th-110").correctOptionIndex, 3);

  const narration = questionsById.get("bcs-50th-031");
  assert.match(narration.prompt, /Helena said, “I took the laptop home with me\.”/);
  assert.equal(narration.options[narration.correctOptionIndex], "Helena said that she had taken the laptop home with her.");
  assert.match(narration.explanation, /“I” and “me” change to “she” and “her”/);

  const transitiveIntransitive = questionsById.get("bcs-50th-060");
  assert.equal(transitiveIntransitive.prompt, "Which of the following verbs can function as both transitive and intransitive?");
  assert.deepEqual(transitiveIntransitive.options, ["sleep", "arrive", "break", "die"]);
  assert.equal(transitiveIntransitive.options[transitiveIntransitive.correctOptionIndex], "break");
  assert.match(transitiveIntransitive.explanation, /She broke the glass.*The glass broke/);

  const puthi = questionsById.get("bcs-50th-029");
  assert.deepEqual(puthi.options, ["ভারত চন্দ্র রায়", "কাজী দৌলত", "আবদুল হাকিম", "ফকির গরীবুল্লাহ"]);
  assert.equal(puthi.options[puthi.correctOptionIndex], "ফকির গরীবুল্লাহ");

  const percipience = questionsById.get("bcs-50th-040");
  assert.equal(percipience.options[percipience.correctOptionIndex], "dullness");
  const crepuscular = questionsById.get("bcs-50th-046");
  assert.equal(crepuscular.options[crepuscular.correctOptionIndex], "twilit");

  const mirror = questionsById.get("bcs-50th-093");
  assert.match(mirror.prompt, /৪ সেকেন্ড/);
  assert.equal(mirror.options[mirror.correctOptionIndex], "৮০ সেমি");

  const mRNA = questionsById.get("bcs-50th-119");
  assert.match(mRNA.prompt, /mRNA/);
  assert.match(mRNA.options[mRNA.correctOptionIndex], /তৈরির নির্দেশ দেয়/);

  const cop1 = questionsById.get("bcs-50th-159");
  assert.equal(cop1.options[cop1.correctOptionIndex], "বার্লিন");
  assert.match(cop1.sourceNote, /https:\/\/unfccc\.int\/conference\/berlin-climate-change-conference-march-1995/);

  const wordOrigins = questionsById.get("bcs-50th-019");
  assert.equal(wordOrigins.options[wordOrigins.correctOptionIndex], "আরবি");
  assert.match(wordOrigins.explanation, /বাংলা একাডেমির আধুনিক বাংলা অভিধান/);
  const laundering = questionsById.get("bcs-50th-126");
  assert.match(laundering.prompt, /বাণিজ্যভিত্তিক মুদ্রাপাচার/);
  assert.equal(laundering.options[laundering.correctOptionIndex], "আয়কর ফাঁকি দেওয়া");
  const militaryCourt = questionsById.get("bcs-50th-132");
  assert.match(militaryCourt.prompt, /সাধারণ আদালতে/);
  assert.equal(militaryCourt.options[militaryCourt.correctOptionIndex], "সামরিক আদালত");
  assert.match(militaryCourt.explanation, /১৩৩ ধারায়/);
  const varieties = questionsById.get("bcs-50th-145");
  assert.match(varieties.prompt, /১৯৭০-এর দশকে অবমুক্ত/);
  assert.equal(varieties.options[varieties.correctOptionIndex], "ব্রি-শাইল, বলাকা");
  assert.match(varieties.explanation, /কম ফলনশীল জাত এবং বর্তমানে চাষের জন্য অনুমোদিত নয়/);

  const bangladeshAffairs = seedQuestions.find(({ id }) => id === "bcs-50th-126");
  assert.match(bangladeshAffairs.prompt, /বাণিজ্যভিত্তিক মুদ্রাপাচার/);
  const pressFreedom = reviewQuestionsById.get("bcs-50th-141");
  const constitutionalGuardian = reviewQuestionsById.get("bcs-50th-150");
  assert.equal(pressFreedom.verified, true);
  assert.equal(constitutionalGuardian.verified, true);

  const equalPerimeter = questionsById.get("bcs-50th-082");
  assert.match(equalPerimeter.prompt, /বর্গ নয় এমন আয়তক্ষেত্র/);
  assert.equal(equalPerimeter.options[equalPerimeter.correctOptionIndex], "বর্গক্ষেত্রের ক্ষেত্রফল আয়তক্ষেত্রের চেয়ে বেশী");

  const knownOcrArtifacts = /5310|\b016\b|০75|Common ৮৮৮|hidden ০০১৮|D ®|Ivemcg|Marinerwas|As You Like 10|What 15|AT Trojan|TSN/;
  for (const question of fiftiethBcsQuestions) {
    for (const text of [question.prompt, ...question.options, question.explanation]) {
      assert.doesNotMatch(text, knownOcrArtifacts, `known OCR artifact remains in ${question.id}`);
    }
  }
});
