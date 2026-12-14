import { getQuestionTopicGroup } from "./bcs-syllabus.js";

export async function listVerifiedTopicQuestions(
  db,
  { userId, subject, topicGroup, limit, after = null },
) {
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
      ...(after ? { id: { gt: after } } : {}),
    },
    select: {
      id: true,
      subject: true,
      prompt: true,
      options: true,
      topic: true,
    },
    orderBy: { id: "asc" },
    take: limit + 1,
  });

  const hasMore = rows.length > limit;
  const questionRows = hasMore ? rows.slice(0, limit) : rows;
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
    nextCursor: hasMore ? questions.at(-1).id : null,
  };
}
