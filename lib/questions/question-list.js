import { createHash, randomBytes } from "node:crypto";
import { getQuestionTopicGroup } from "./bcs-syllabus.js";

const QUESTION_CURSOR_PATTERN = /^([a-f0-9]{32})_([1-9]\d{0,8})$/;

export function isValidQuestionCursor(cursor) {
  return typeof cursor === "string" && QUESTION_CURSOR_PATTERN.test(cursor);
}

function parseQuestionCursor(cursor) {
  const match = cursor?.match(QUESTION_CURSOR_PATTERN);
  return match ? { seed: match[1], offset: Number(match[2]) } : null;
}

export function orderQuestionsForVisit(questions, seed) {
  return questions
    .map((question) => ({
      question,
      rank: createHash("sha256").update(`${seed}:${question.id}`).digest("hex"),
    }))
    .sort((first, second) => first.rank.localeCompare(second.rank) || first.question.id.localeCompare(second.question.id))
    .map(({ question }) => question);
}

export async function listVerifiedTopicQuestions(
  db,
  { userId, subject, topicGroup, limit, after = null },
) {
  const cursor = after === null ? null : parseQuestionCursor(after);
  if (after !== null && !cursor) {
    throw new Error("Invalid question rotation cursor.");
  }

  const baseWhere = { examTrack: "BCS", verified: true, subject };
  const groupedTopics = await db.question.groupBy({
    by: ["topic"],
    where: baseWhere,
    _count: { _all: true },
  });
  const topicLabels = groupedTopics
    .filter((row) => getQuestionTopicGroup(row.topic) === topicGroup)
    .map((row) => row.topic);

  if (topicLabels.length === 0) {
    return { questions: [], nextCursor: null };
  }

  const rows = await db.question.findMany({
    where: {
      ...baseWhere,
      topic: { in: topicLabels },
    },
    select: {
      id: true,
      subject: true,
      prompt: true,
      options: true,
      topic: true,
    },
    orderBy: { id: "asc" },
  });

  const shouldRotate = rows.length > limit || cursor !== null;
  const seed = cursor?.seed ?? randomBytes(16).toString("hex");
  const orderedRows = shouldRotate ? orderQuestionsForVisit(rows, seed) : rows;
  const offset = cursor?.offset ?? 0;
  const questionRows = orderedRows.slice(offset, offset + limit);
  const nextOffset = offset + questionRows.length;
  const nextCursor = nextOffset < orderedRows.length ? `${seed}_${nextOffset}` : null;
  const savedRows = await db.savedQuestion.findMany({
    where: {
      userId,
      questionId: { in: questionRows.map((question) => question.id) },
    },
    select: { questionId: true },
  });
  const savedIds = new Set(savedRows.map((row) => row.questionId));
  const questions = questionRows.map((question) => ({
    ...question,
    isSaved: savedIds.has(question.id),
  }));

  return {
    questions,
    nextCursor,
  };
}
