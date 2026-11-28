import assert from "node:assert/strict";
import test from "node:test";
import { seedQuestions } from "../data/seed-questions.js";

test("the verified Bangla BCS seed bank has 20 complete questions", () => {
  assert.equal(seedQuestions.length, 20);
  assert.equal(new Set(seedQuestions.map((question) => question.id)).size, 20);

  for (const question of seedQuestions) {
    assert.equal(question.examTrack, "BCS");
    assert.equal(question.subject, "বাংলাদেশ বিষয়াবলি");
    assert.equal(question.verified, true);
    assert.equal(typeof question.prompt, "string");
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.correctOptionIndex));
    assert.ok(question.correctOptionIndex >= 0 && question.correctOptionIndex < 4);
    assert.equal(typeof question.explanation, "string");
    assert.match(question.sourceNote, /https?:\/\//);
  }
});
