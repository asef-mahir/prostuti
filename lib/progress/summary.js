export async function getProgressSummary(db, userId) {
  if (typeof userId !== "string" || userId.length === 0) {
    throw new Error("A signed-in user id is required.");
  }

  const aggregate = await db.quizAttempt.aggregate({
    where: { userId, status: "completed" },
    _count: { _all: true },
    _sum: { score: true, total: true },
  });

  const completedQuizCount = aggregate._count._all;
  const totalCorrect = aggregate._sum.score ?? 0;
  const totalQuestions = aggregate._sum.total ?? 0;
  const overallAccuracyPercent = totalQuestions
    ? Number(((totalCorrect / totalQuestions) * 100).toFixed(1))
    : 0;

  return {
    completedQuizCount,
    totalCorrect,
    totalQuestions,
    overallAccuracyPercent,
    hasAttempts: completedQuizCount > 0,
  };
}
