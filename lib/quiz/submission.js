import { QUIZ_SIZE } from "./rules.js";

export function evaluateSubmittedAnswers({ questionIds, questions, answers }) {
  if (
    !Array.isArray(questionIds) ||
    questionIds.length !== QUIZ_SIZE ||
    new Set(questionIds).size !== QUIZ_SIZE ||
    !Array.isArray(questions) ||
    !Array.isArray(answers) ||
    answers.length > QUIZ_SIZE
  ) {
    return { ok: false, reason: "invalid_attempt_data" };
  }

  const questionsById = new Map(questions.map((question) => [question.id, question]));
  if (
    questionsById.size !== QUIZ_SIZE ||
    questionIds.some((questionId) => !questionsById.has(questionId))
  ) {
    return { ok: false, reason: "invalid_attempt_data" };
  }

  const selectedByQuestionId = new Map();
  const normalizedAnswers = [];

  for (const answer of answers) {
    if (!answer || typeof answer !== "object" || Array.isArray(answer)) {
      return { ok: false, reason: "invalid_answer" };
    }

    const keys = Object.keys(answer);
    if (
      keys.some((key) => !["questionId", "selectedOptionIndex"].includes(key)) ||
      typeof answer.questionId !== "string" ||
      !questionIds.includes(answer.questionId) ||
      selectedByQuestionId.has(answer.questionId)
    ) {
      return { ok: false, reason: "invalid_answer" };
    }

    const question = questionsById.get(answer.questionId);
    if (
      !Array.isArray(question.options) ||
      !Number.isInteger(question.correctOptionIndex) ||
      question.correctOptionIndex < 0 ||
      question.correctOptionIndex >= question.options.length
    ) {
      return { ok: false, reason: "invalid_attempt_data" };
    }

    if (
      !Number.isInteger(answer.selectedOptionIndex) ||
      answer.selectedOptionIndex < 0 ||
      answer.selectedOptionIndex >= question.options.length
    ) {
      return { ok: false, reason: "invalid_answer" };
    }

    selectedByQuestionId.set(answer.questionId, answer.selectedOptionIndex);
    normalizedAnswers.push({
      questionId: answer.questionId,
      selectedOptionIndex: answer.selectedOptionIndex,
    });
  }

  const results = questionIds.map((questionId) => {
    const question = questionsById.get(questionId);
    const selectedOptionIndex = selectedByQuestionId.get(questionId) ?? null;
    const isCorrect = selectedOptionIndex === question.correctOptionIndex;

    return {
      questionId,
      prompt: question.prompt,
      options: question.options,
      selectedOptionIndex,
      correctOptionIndex: question.correctOptionIndex,
      isCorrect,
      explanation: question.explanation,
      sourceNote: question.sourceNote,
    };
  });

  return {
    ok: true,
    normalizedAnswers,
    score: results.filter((result) => result.isCorrect).length,
    results,
  };
}
