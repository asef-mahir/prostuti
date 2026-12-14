export async function checkQuestionAnswer(db, { questionId, selectedOptionIndex }) {
  const question = await db.question.findFirst({
    where: { id: questionId, examTrack: "BCS", verified: true },
    select: {
      id: true,
      options: true,
      correctOptionIndex: true,
      explanation: true,
      sourceNote: true,
    },
  });

  if (!question) return { status: "not_found" };
  if (
    !Array.isArray(question.options) ||
    !Number.isInteger(question.correctOptionIndex) ||
    question.correctOptionIndex < 0 ||
    question.correctOptionIndex >= question.options.length ||
    typeof question.explanation !== "string"
  ) {
    return { status: "invalid_question" };
  }
  if (
    !Number.isInteger(selectedOptionIndex) ||
    selectedOptionIndex < 0 ||
    selectedOptionIndex >= question.options.length
  ) {
    return { status: "invalid_answer" };
  }

  return {
    status: "ok",
    body: {
      questionId: question.id,
      selectedOptionIndex,
      correctOptionIndex: question.correctOptionIndex,
      isCorrect: selectedOptionIndex === question.correctOptionIndex,
      explanation: question.explanation,
      sourceNote: question.sourceNote,
    },
  };
}
