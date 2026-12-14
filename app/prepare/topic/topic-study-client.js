"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./topic.module.css";

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"];

export default function TopicStudyClient({ subject, topicGroup }) {
  const [questions, setQuestions] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [answerResults, setAnswerResults] = useState({});
  const [answerOpen, setAnswerOpen] = useState({});
  const [checkingIds, setCheckingIds] = useState({});
  const [questionErrors, setQuestionErrors] = useState({});
  const [pageState, setPageState] = useState("loading");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions(cursor = null) {
      if (!subject || !topicGroup) {
        setPageState("invalid");
        return;
      }

      setPageState(cursor ? "loading-more" : "loading");
      setPageError("");
      const params = new URLSearchParams({ subject, topicGroup, limit: "10" });
      if (cursor) params.set("after", cursor);

      try {
        const response = await fetch(`/api/questions?${params.toString()}`, { cache: "no-store" });
        const result = await response.json();

        if (cancelled) return;
        if (response.status === 401) {
          setPageState("unauthenticated");
          return;
        }
        if (response.status === 402) {
          setPageState("subscription-required");
          return;
        }
        if (!response.ok) throw new Error("এই টপিকের প্রশ্ন লোড করা যায়নি।");

        setQuestions((current) => cursor ? [...current, ...result.questions] : result.questions);
        setNextCursor(result.nextCursor ?? null);
        setPageState("ready");
      } catch (loadError) {
        if (cancelled) return;
        setPageError(loadError.message || "এই টপিকের প্রশ্ন লোড করা যায়নি।");
        setPageState("error");
      }
    }

    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, [subject, topicGroup]);

  async function loadMoreQuestions() {
    if (!nextCursor || pageState === "loading-more") return;

    setPageState("loading-more");
    setPageError("");
    const params = new URLSearchParams({ subject, topicGroup, limit: "10", after: nextCursor });

    try {
      const response = await fetch(`/api/questions?${params.toString()}`, { cache: "no-store" });
      const result = await response.json();

      if (response.status === 401) {
        setPageState("unauthenticated");
        return;
      }
      if (response.status === 402) {
        setPageState("subscription-required");
        return;
      }
      if (!response.ok) throw new Error("আরও প্রশ্ন লোড করা যায়নি।");

      setQuestions((current) => [...current, ...result.questions]);
      setNextCursor(result.nextCursor ?? null);
      setPageState("ready");
    } catch (loadError) {
      setPageError(loadError.message || "আরও প্রশ্ন লোড করা যায়নি।");
      setPageState("ready");
    }
  }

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

      if (response.status === 401) {
        setPageState("unauthenticated");
        return;
      }
      if (response.status === 402) {
        setPageState("subscription-required");
        return;
      }
      if (response.status === 404) {
        throw new Error("প্রশ্নটি আর পাওয়া যাচ্ছে না।");
      }
      if (!response.ok) {
        throw new Error("উত্তর যাচাই করা যায়নি। আবার চেষ্টা করুন।");
      }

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

  function toggleAnswer(questionId) {
    setAnswerOpen((current) => ({ ...current, [questionId]: !current[questionId] }));
  }

  const pageTitle = topicGroup || "টপিক অনুশীলন";

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <Link className={styles.headerLink} href="/quiz">কুইজ অনুশীলন</Link>
      </header>

      <div className={styles.backRow}>
        <Link href="/prepare">← বিষয় ও টপিকসমূহ</Link>
      </div>

      <section className={styles.intro} aria-labelledby="topic-title">
        <p className={styles.eyebrow}>{subject || "BCS"} · সময়চাপ ছাড়া অনুশীলন</p>
        <h1 id="topic-title">{pageTitle}</h1>
        <p className={styles.description}>
          একটি প্রশ্নের উত্তর বেছে যাচাই করুন। উত্তর ও ব্যাখ্যা শুধু সেই প্রশ্ন জমা দেওয়ার পর দেখানো হবে।
        </p>
      </section>

      {pageState === "loading" && <p className={styles.status} role="status">প্রশ্ন লোড হচ্ছে…</p>}
      {pageState === "invalid" && (
        <section className={styles.messageCard}>
          <h2>টপিকটি পাওয়া যায়নি</h2>
          <p>বিষয়তালিকা থেকে একটি টপিক বেছে নিন।</p>
        </section>
      )}
      {pageState === "unauthenticated" && (
        <section className={styles.messageCard}>
          <h2>অনুশীলন চালিয়ে যেতে সাইন ইন করুন</h2>
          <Link className={styles.primaryLink} href="/login">সাইন ইন করুন</Link>
        </section>
      )}
      {pageState === "subscription-required" && (
        <section className={styles.messageCard}>
          <h2>সক্রিয় সাবস্ক্রিপশন প্রয়োজন</h2>
          <Link className={styles.primaryLink} href="/subscription">সাবস্ক্রিপশন দেখুন</Link>
        </section>
      )}
      {pageState === "error" && <p className={styles.error} role="alert">{pageError}</p>}

      {pageState === "ready" && questions.length === 0 && (
        <p className={styles.emptyState}>এই টপিকে এখনো কোনো যাচাইকৃত প্রশ্ন নেই।</p>
      )}

      {questions.length > 0 && (
        <section className={styles.questionList} aria-label={`${pageTitle} প্রশ্ন`}>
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
                  <span>{question.topic}</span>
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

                {questionErrors[question.id] && (
                  <p className={styles.error} role="alert">{questionErrors[question.id]}</p>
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
                      onClick={() => toggleAnswer(question.id)}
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
      )}

      {pageError && (pageState === "ready" || pageState === "loading-more") && (
        <p className={styles.error} role="alert">{pageError}</p>
      )}
      {nextCursor && (
        <button
          className={styles.moreButton}
          type="button"
          disabled={pageState === "loading-more"}
          onClick={loadMoreQuestions}
        >
          {pageState === "loading-more" ? "লোড হচ্ছে…" : "আরও প্রশ্ন দেখুন"}
        </button>
      )}
    </main>
  );
}
