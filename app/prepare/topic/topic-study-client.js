"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QuestionPracticeList from "../question-practice-list.js";
import styles from "./topic.module.css";

export default function TopicStudyClient({ subject, topicGroup }) {
  const [questions, setQuestions] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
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

  async function toggleSaved(question) {
    const removing = question.isSaved;
    const response = await fetch(
      removing
        ? `/api/questions/saved/${encodeURIComponent(question.id)}`
        : "/api/questions/saved",
      {
        method: removing ? "DELETE" : "POST",
        ...(removing ? {} : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId: question.id }),
        }),
      },
    );
    const result = await response.json();

    if (response.status === 401 || response.status === 402) {
      setPageState(response.status === 401 ? "unauthenticated" : "subscription-required");
      return { ok: false };
    }
    if (!response.ok) {
      return { ok: false, message: "প্রশ্নটি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।" };
    }

    setQuestions((current) => current.map((item) => (
      item.id === question.id ? { ...item, isSaved: !removing } : item
    )));
    return { ok: true };
  }

  const pageTitle = topicGroup || "টপিক অনুশীলন";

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

      {questions.length > 0 && !["unauthenticated", "subscription-required"].includes(pageState) && (
        <QuestionPracticeList
          questions={questions}
          onToggleSaved={toggleSaved}
          onAccessError={(status) => setPageState(status === 401 ? "unauthenticated" : "subscription-required")}
        />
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
