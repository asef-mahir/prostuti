"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BCS_PRELIMINARY_SYLLABUS_URL } from "../../lib/questions/bcs-syllabus.js";
import styles from "./prepare.module.css";

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"];

export default function PrepareClient() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [catalogState, setCatalogState] = useState("loading");
  const [questionState, setQuestionState] = useState("idle");
  const [error, setError] = useState("");
  const requestSequence = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      try {
        const response = await fetch("/api/questions/catalog", { cache: "no-store" });
        const result = await response.json();

        if (cancelled) return;
        if (response.status === 401) {
          setCatalogState("unauthenticated");
          return;
        }
        if (response.status === 402) {
          setCatalogState("subscription-required");
          return;
        }
        if (!response.ok) throw new Error("বিষয়তালিকা এখন পাওয়া যাচ্ছে না।");

        const catalog = Array.isArray(result.subjects) ? result.subjects : [];
        setSubjects(catalog);
        setSelectedSubject(catalog.find((subject) => subject.questionCount > 0)?.name ?? "");
        setCatalogState("ready");
      } catch (loadError) {
        if (cancelled) return;
        setError(loadError.message || "বিষয়তালিকা এখন পাওয়া যাচ্ছে না।");
        setCatalogState("error");
      }
    }

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  async function loadTopicQuestions(topicGroup, cursor = null) {
    const requestId = ++requestSequence.current;
    const params = new URLSearchParams({
      subject: selectedSubject,
      topicGroup,
      limit: "10",
    });
    if (cursor) params.set("after", cursor);

    setQuestionState(cursor ? "loading-more" : "loading");
    setError("");

    try {
      const response = await fetch(`/api/questions?${params.toString()}`, { cache: "no-store" });
      const result = await response.json();
      if (requestId !== requestSequence.current) return;

      if (response.status === 401) {
        setCatalogState("unauthenticated");
        setQuestionState("idle");
        return;
      }
      if (response.status === 402) {
        setCatalogState("subscription-required");
        setQuestionState("idle");
        return;
      }
      if (!response.ok) throw new Error("প্রশ্নগুলো এখন লোড করা যাচ্ছে না।");

      setQuestions((current) => cursor ? [...current, ...result.questions] : result.questions);
      setNextCursor(result.nextCursor ?? null);
      setQuestionState("ready");
    } catch (loadError) {
      if (requestId !== requestSequence.current) return;
      setError(loadError.message || "প্রশ্নগুলো এখন লোড করা যাচ্ছে না।");
      setQuestionState("error");
    }
  }

  function chooseSubject(subject) {
    if (subject.questionCount === 0) return;
    requestSequence.current += 1;
    setSelectedSubject(subject.name);
    setSelectedTopic(null);
    setQuestions([]);
    setNextCursor(null);
    setError("");
    setQuestionState("idle");
  }

  function chooseTopic(topic) {
    setSelectedTopic(topic.topic);
    setQuestions([]);
    setNextCursor(null);
    loadTopicQuestions(topic.topic);
  }

  const activeSubject = subjects.find((subject) => subject.name === selectedSubject);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <Link className={styles.headerLink} href="/quiz">কুইজ অনুশীলন</Link>
      </header>

      <section className={styles.intro} aria-labelledby="prepare-title">
        <p className={styles.eyebrow}>BCS PRELIMINARY · ২০০ নম্বর</p>
        <h1 id="prepare-title">বিষয়ভিত্তিক অনুশীলন</h1>
        <p className={styles.description}>
          আজ যে বিষয়টি পড়তে চান, সেটি বেছে নিন। প্রশ্নগুলো বিষয় ও টপিক ধরে সাজানো।
        </p>
        <a
          className={styles.syllabusLink}
          href={BCS_PRELIMINARY_SYLLABUS_URL}
          target="_blank"
          rel="noreferrer"
        >
          BPSC-এর প্রিলিমিনারি বিষয়তালিকা দেখুন ↗
        </a>
      </section>

      {catalogState === "loading" && (
        <p className={styles.status} role="status">বিষয়তালিকা লোড হচ্ছে…</p>
      )}

      {catalogState === "unauthenticated" && (
        <section className={styles.messageCard}>
          <h2>অনুশীলন চালিয়ে যেতে সাইন ইন করুন</h2>
          <p>সাইন ইন করলে বিষয়ভিত্তিক প্রশ্নগুলো দেখতে পারবেন।</p>
          <Link className={styles.primaryLink} href="/login">সাইন ইন করুন</Link>
        </section>
      )}

      {catalogState === "subscription-required" && (
        <section className={styles.messageCard}>
          <h2>সক্রিয় সাবস্ক্রিপশন প্রয়োজন</h2>
          <p>সাবস্ক্রিপশন চালু থাকলে বিষয়ভিত্তিক অনুশীলন করতে পারবেন।</p>
          <Link className={styles.primaryLink} href="/subscription">সাবস্ক্রিপশন দেখুন</Link>
        </section>
      )}

      {catalogState === "error" && (
        <p className={styles.error} role="alert">{error}</p>
      )}

      {catalogState === "ready" && (
        <>
          <section className={styles.subjectSection} aria-labelledby="subject-title">
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>প্রথমে বিষয় বেছে নিন</p>
                <h2 id="subject-title">প্রিলিমিনারির বিষয়সমূহ</h2>
              </div>
              <span className={styles.totalCount}>মোট ২০০ নম্বর</span>
            </div>

            <div className={styles.subjectGrid}>
              {subjects.map((subject, index) => {
                const active = subject.name === selectedSubject;
                const unavailable = subject.questionCount === 0;

                return (
                  <button
                    className={`${styles.subjectCard} ${active ? styles.subjectActive : ""}`}
                    key={subject.name}
                    type="button"
                    onClick={() => chooseSubject(subject)}
                    disabled={unavailable}
                    aria-pressed={active}
                  >
                    <span className={styles.subjectNumber}>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{subject.name}</strong>
                    <span className={styles.subjectMeta}>
                      {subject.marks} নম্বর
                      <span aria-hidden="true"> · </span>
                      {unavailable ? "প্রশ্ন যোগ হচ্ছে" : `${subject.questionCount}টি প্রশ্ন`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {activeSubject && activeSubject.questionCount > 0 && (
            <section className={styles.topicSection} aria-labelledby="topic-title">
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>{activeSubject.name}</p>
                  <h2 id="topic-title">কোন টপিক থেকে শুরু করবেন?</h2>
                </div>
                <span className={styles.totalCount}>{activeSubject.questionCount}টি প্রশ্ন</span>
              </div>

              <div className={styles.topicGrid}>
                {activeSubject.topics.map((topic) => (
                  <button
                    className={`${styles.topicCard} ${selectedTopic === topic.topic ? styles.topicActive : ""}`}
                    key={topic.topic}
                    type="button"
                    onClick={() => chooseTopic(topic)}
                    aria-pressed={selectedTopic === topic.topic}
                  >
                    <span>{topic.topic}</span>
                    <strong>{topic.questionCount}টি প্রশ্ন <span aria-hidden="true">→</span></strong>
                  </button>
                ))}
              </div>
            </section>
          )}

          {selectedTopic && (
            <section className={styles.questionsSection} aria-labelledby="questions-title">
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>{activeSubject?.name} · {selectedTopic}</p>
                  <h2 id="questions-title">প্রশ্নগুলো</h2>
                </div>
              </div>

              {questionState === "loading" && (
                <p className={styles.status} role="status">প্রশ্ন লোড হচ্ছে…</p>
              )}
              {questionState === "error" && (
                <p className={styles.error} role="alert">{error}</p>
              )}
              {questionState === "ready" && questions.length === 0 && (
                <p className={styles.emptyState}>এই টপিকে এখনো কোনো যাচাইকৃত প্রশ্ন নেই।</p>
              )}
              {questions.length > 0 && (
                <div className={styles.questionList}>
                  {questions.map((question, index) => (
                    <article className={styles.questionCard} key={question.id}>
                      <div className={styles.questionTopline}>
                        <span>প্রশ্ন {index + 1}</span>
                        <span>{question.topic}</span>
                      </div>
                      <h3>{question.prompt}</h3>
                      <ol className={styles.options}>
                        {question.options.map((option, optionIndex) => (
                          <li key={`${question.id}-${optionIndex}`}>
                            <span>{OPTION_LABELS[optionIndex] ?? optionIndex + 1}</span>
                            <p>{option}</p>
                          </li>
                        ))}
                      </ol>
                    </article>
                  ))}
                </div>
              )}
              {error && questionState === "loading-more" && (
                <p className={styles.error} role="alert">{error}</p>
              )}
              {nextCursor && (
                <button
                  className={styles.moreButton}
                  type="button"
                  disabled={questionState === "loading-more"}
                  onClick={() => loadTopicQuestions(selectedTopic, nextCursor)}
                >
                  {questionState === "loading-more" ? "লোড হচ্ছে…" : "আরও প্রশ্ন দেখুন"}
                </button>
              )}
            </section>
          )}
        </>
      )}

      {error && catalogState === "ready" && questionState !== "error" && questionState !== "loading-more" && (
        <p className={styles.error} role="alert">{error}</p>
      )}
    </main>
  );
}
