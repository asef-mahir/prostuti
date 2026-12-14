export async function saveVerifiedQuestion(db, { userId, questionId }) {
  const question = await db.question.findFirst({
    where: { id: questionId, examTrack: "BCS", verified: true },
    select: { id: true },
  });

  if (!question) return { status: "not_found" };

  await db.savedQuestion.upsert({
    where: { userId_questionId: { userId, questionId } },
    create: { userId, questionId },
    update: {},
  });

  return { status: "saved" };
}

export async function listSavedQuestions(db, userId) {
  const rows = await db.savedQuestion.findMany({
    where: {
      userId,
      question: { examTrack: "BCS", verified: true },
    },
    orderBy: { savedAt: "desc" },
    select: {
      savedAt: true,
      question: {
        select: {
          id: true,
          subject: true,
          topic: true,
          prompt: true,
          options: true,
        },
      },
    },
  });

  return rows.map(({ savedAt, question }) => ({
    ...question,
    savedAt,
    isSaved: true,
  }));
}

export async function removeSavedQuestion(db, { userId, questionId }) {
  const result = await db.savedQuestion.deleteMany({
    where: { userId, questionId },
  });

  return { removed: result.count > 0 };
}
