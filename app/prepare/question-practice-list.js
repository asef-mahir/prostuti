"use client";

import { useState } from "react";
import styles from "./question-practice-list.module.css";

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"];

export default function QuestionPracticeList({ questions, onToggleSaved, onAccessError }) {
  const [selectedOptions, setSelectedOptions] = useState({});
  const [answerResults, setAnswerResults] = useState({});
  const [answerOpen, setAnswerOpen] = useState({});
  const [checkingIds, setCheckingIds] = useState({});
  const [questionErrors, setQuestionErrors] = useState({});
  const [savingIds, setSavingIds] = useState({});
  const [saveErrors, setSaveErrors] = useState({});

  function selectOption(questionId, optionIndex) {
    if (answerResults[questionId] || checkingIds[questionId]) return;
    setSelectedOptions((current) => ({ ...current, [questionId]: optionIndex }));
    setQuestionErrors((current) => ({ ...current, [questionId]: "" }));
  }

  async function checkAnswer(questionId) {
    const selectedOptionIndex = selectedOptions[questionId];
    if (!Number.isInteger(selectedOptionIndex) || checkingIds[questionId]) return;

    setCheckingIds((current) => ({ ...current, [questionId]: true }));
    setQuestionErrors((current) => ({ ...current, [questionId]: "" }));

    try {
      const response = await fetch(`/api/questions/${encodeURIComponent(questionId)}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedOptionIndex }),
      });
      const result = await response.json();

      if (response.status === 401 || response.status === 402) {
        onAccessError(response.status);
        return;
      }
      if (response.status === 404) throw new Error("প্রশ্নটি আর পাওয়া যাচ্ছে না।");
      if (!response.ok) throw new Error("উত্তর যাচাই করা যায়নি। আবার চেষ্টা করুন।");

      setAnswerResults((current) => ({ ...current, [questionId]: result }));
      setAnswerOpen((current) => ({ ...current, [questionId]: true }));
    } catch (answerError) {
      setQuestionErrors((current) => ({
        ...current,
        [questionId]: answerError.message || "উত্তর যাচাই করা যায়নি। আবার চেষ্টা করুন।",
      }));
    } finally {
      setCheckingIds((current) => ({ ...current, [questionId]: false }));
    }
  }

  async function toggleSaved(question) {
    if (savingIds[question.id]) return;

    setSavingIds((current) => ({ ...current, [question.id]: true }));
    setSaveErrors((current) => ({ ...current, [question.id]: "" }));
    try {
      const result = await onToggleSaved(question);
      if (!result?.ok && result?.message) {
        setSaveErrors((current) => ({ ...current, [question.id]: result.message }));
      }
    } catch {
      setSaveErrors((current) => ({ ...current, [question.id]: "প্রশ্নটি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।" }));
    } finally {
      setSavingIds((current) => ({ ...current, [question.id]: false }));
    }
  }

  return (
    <section className={styles.questionList} aria-label="বিষয়ভিত্তিক MCQ প্রশ্ন">
      {questions.map((question, index) => {
        const result = answerResults[question.id];
        const isChecking = Boolean(checkingIds[question.id]);
        const answerIsOpen = answerOpen[question.id] !== false;

        return (
          <article
            className={`${styles.questionCard} ${result ? (result.isCorrect ? styles.correctCard : styles.incorrectCard) : ""}`}
            key={question.id}
          >
            <div className={styles.questionTopline}>
              <span>প্রশ্ন {index + 1}</span>
              <span>{question.subject ? `${question.subject} · ` : ""}{question.topic}</span>
            </div>
            <h2>{question.prompt}</h2>

            <fieldset className={styles.optionList} disabled={Boolean(result) || isChecking}>
              <legend>একটি উত্তর বেছে নিন</legend>
              {question.options.map((option, optionIndex) => {
                const isSelected = selectedOptions[question.id] === optionIndex;
                const isCorrect = result?.correctOptionIndex === optionIndex;
                const isWrongSelection = result && isSelected && !result.isCorrect;
                const optionClass = [
                  styles.option,
                  isSelected ? styles.optionSelected : "",
                  isCorrect ? styles.optionCorrect : "",
                  isWrongSelection ? styles.optionIncorrect : "",
                ].filter(Boolean).join(" ");

                return (
                  <label className={optionClass} key={`${question.id}-${optionIndex}`}>
                    <input
                      type="radio"
                      name={`answer-${question.id}`}
                      value={optionIndex}
                      checked={isSelected}
                      onChange={() => selectOption(question.id, optionIndex)}
                    />
                    <span className={styles.optionLetter}>{OPTION_LABELS[optionIndex] ?? optionIndex + 1}</span>
                    <span className={styles.optionText}>{option}</span>
                    {isCorrect && <span className={styles.optionMark} aria-label="সঠিক উত্তর">✓</span>}
                    {isWrongSelection && <span className={styles.optionMark} aria-label="আপনার নির্বাচিত উত্তর">×</span>}
                  </label>
                );
              })}
            </fieldset>

            <div className={styles.cardActions}>
              {!result && (
                <button
                  className={styles.checkButton}
                  type="button"
                  disabled={!Number.isInteger(selectedOptions[question.id]) || isChecking}
                  onClick={() => checkAnswer(question.id)}
                >
                  {isChecking ? "যাচাই হচ্ছে…" : "উত্তর যাচাই করুন"}
                </button>
              )}
              <button
                className={styles.saveButton}
                type="button"
                aria-label={question.isSaved ? "বুকমার্ক সরান" : "বুকমার্ক করুন"}
                aria-pressed={Boolean(question.isSaved)}
                disabled={Boolean(savingIds[question.id])}
                onClick={() => toggleSaved(question)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill={question.isSaved ? "currentColor" : "none"}
                >
                  <path
                    d="M6.5 3.75h11a1 1 0 0 1 1 1v15.5L12 16.1l-6.5 4.15V4.75a1 1 0 0 1 1-1Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>
                  {savingIds[question.id]
                    ? "বুকমার্ক হচ্ছে…"
                    : question.isSaved ? "বুকমার্ক করা হয়েছে" : "বুকমার্ক করুন"}
                </span>
              </button>
            </div>

            {questionErrors[question.id] && (
              <p className={styles.error} role="alert">{questionErrors[question.id]}</p>
            )}
            {saveErrors[question.id] && (
              <p className={styles.error} role="alert">{saveErrors[question.id]}</p>
            )}

            {result && (
              <div className={styles.answerPanel}>
                <p className={result.isCorrect ? styles.correctMessage : styles.incorrectMessage} role="status">
                  {result.isCorrect ? "সঠিক উত্তর!" : "উত্তরটি মেলেনি"}
                </p>
                <button
                  className={styles.answerToggle}
                  type="button"
                  aria-expanded={answerIsOpen}
                  onClick={() => setAnswerOpen((current) => ({ ...current, [question.id]: !current[question.id] }))}
                >
                  {answerIsOpen ? "উত্তর ও ব্যাখ্যা লুকান" : "উত্তর ও ব্যাখ্যা দেখুন"}
                </button>
                {answerIsOpen && (
                  <div className={styles.explanation}>
                    <p>
                      <strong>সঠিক উত্তর:</strong>{" "}
                      {OPTION_LABELS[result.correctOptionIndex] ?? result.correctOptionIndex + 1}){" "}
                      {question.options[result.correctOptionIndex]}
                    </p>
                    <p>{result.explanation}</p>
                    {result.sourceNote && <p className={styles.sourceNote}>সূত্র: {result.sourceNote}</p>}
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
