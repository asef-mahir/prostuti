"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BCS_PRELIMINARY_SYLLABUS_URL } from "../../lib/questions/bcs-syllabus.js";
import styles from "./prepare.module.css";

export default function PrepareClient() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [catalogState, setCatalogState] = useState("loading");
  const [error, setError] = useState("");
  const [topicRevealRequest, setTopicRevealRequest] = useState(0);
  const topicHeadingRef = useRef(null);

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

  function chooseSubject(subject) {
    if (subject.questionCount === 0) return;
    setSelectedSubject(subject.name);
    setTopicRevealRequest((request) => request + 1);
  }

  const activeSubject = subjects.find((subject) => subject.name === selectedSubject);

  useEffect(() => {
    if (topicRevealRequest === 0 || !activeSubject) return;

    const heading = topicHeadingRef.current;
    if (!heading) return;

    const frame = window.requestAnimationFrame(() => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      heading.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      heading.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [activeSubject, topicRevealRequest]);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <nav className={styles.headerActions} aria-label="প্রধান নেভিগেশন">
          <Link className={styles.headerLink} href="/prepare/saved">সংরক্ষিত প্রশ্ন</Link>
          <Link className={styles.headerLink} href="/quiz">কুইজ অনুশীলন</Link>
        </nav>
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
                    aria-expanded={active}
                    aria-controls={active ? "selected-topic-panel" : undefined}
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
            {!activeSubject && (
              <p className={styles.topicHint} role="status">
                টপিক দেখতে একটি বিষয় বেছে নিন।
              </p>
            )}
          </section>

          {activeSubject && activeSubject.questionCount > 0 && (
            <section
              className={styles.topicSection}
              id="selected-topic-panel"
              aria-labelledby="topic-title"
              aria-live="polite"
            >
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.eyebrow}>{activeSubject.name}</p>
                  <h2 id="topic-title" ref={topicHeadingRef} tabIndex={-1}>
                    কোন টপিক থেকে শুরু করবেন?
                  </h2>
                </div>
                <span className={styles.totalCount}>{activeSubject.questionCount}টি প্রশ্ন</span>
              </div>

              <div className={styles.topicGrid}>
                {activeSubject.topics.map((topic) => {
                  const params = new URLSearchParams({
                    subject: activeSubject.name,
                    topicGroup: topic.topic,
                  });

                  return (
                    <Link
                      className={styles.topicCard}
                      key={topic.topic}
                      href={`/prepare/topic?${params.toString()}`}
                    >
                      <span>{topic.topic}</span>
                      <strong>{topic.questionCount}টি প্রশ্ন <span aria-hidden="true">→</span></strong>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
