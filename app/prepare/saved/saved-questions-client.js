"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QuestionPracticeList from "../question-practice-list.js";
import styles from "../topic/topic.module.css";

export default function SavedQuestionsClient() {
  const [questions, setQuestions] = useState([]);
  const [pageState, setPageState] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSavedQuestions() {
      try {
        const response = await fetch("/api/questions/saved", { cache: "no-store" });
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
        if (!response.ok) throw new Error("সংরক্ষিত প্রশ্ন লোড করা যায়নি।");

        setQuestions(Array.isArray(result.questions) ? result.questions : []);
        setPageState("ready");
      } catch (loadError) {
        if (cancelled) return;
        setError(loadError.message || "সংরক্ষিত প্রশ্ন লোড করা যায়নি।");
        setPageState("error");
      }
    }

    loadSavedQuestions();
    return () => {
      cancelled = true;
    };
  }, []);

  async function removeSavedQuestion(question) {
    const response = await fetch(`/api/questions/saved/${encodeURIComponent(question.id)}`, {
      method: "DELETE",
    });
    const result = await response.json();

    if (response.status === 401 || response.status === 402) {
      setPageState(response.status === 401 ? "unauthenticated" : "subscription-required");
      return { ok: false };
    }
    if (!response.ok) {
      return { ok: false, message: "প্রশ্নটি সংরক্ষণ থেকে সরানো যায়নি। আবার চেষ্টা করুন।" };
    }

    setQuestions((current) => current.filter((item) => item.id !== question.id));
    return { ok: true };
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <nav className={styles.headerActions} aria-label="প্রধান নেভিগেশন">
          <Link className={styles.headerLink} href="/prepare">বিষয়ভিত্তিক অনুশীলন</Link>
          <Link className={styles.headerLink} href="/quiz">কুইজ অনুশীলন</Link>
        </nav>
      </header>

      <div className={styles.backRow}>
        <Link href="/prepare">← বিষয় ও টপিকসমূহ</Link>
      </div>

      <section className={styles.intro} aria-labelledby="saved-title">
        <p className={styles.eyebrow}>আপনার বেছে রাখা প্রশ্ন</p>
        <h1 id="saved-title">সংরক্ষিত প্রশ্ন</h1>
        <p className={styles.description}>
          পরে অনুশীলনের জন্য রাখা প্রশ্নগুলো থেকে সময়চাপ ছাড়া উত্তর যাচাই করুন।
        </p>
      </section>

      {pageState === "loading" && <p className={styles.status} role="status">সংরক্ষিত প্রশ্ন লোড হচ্ছে…</p>}
      {pageState === "error" && <p className={styles.error} role="alert">{error}</p>}
      {pageState === "unauthenticated" && (
        <section className={styles.messageCard}>
          <h2>সংরক্ষিত প্রশ্ন দেখতে সাইন ইন করুন</h2>
          <Link className={styles.primaryLink} href="/login">সাইন ইন করুন</Link>
        </section>
      )}
      {pageState === "subscription-required" && (
        <section className={styles.messageCard}>
          <h2>সক্রিয় সাবস্ক্রিপশন প্রয়োজন</h2>
          <Link className={styles.primaryLink} href="/subscription">সাবস্ক্রিপশন দেখুন</Link>
        </section>
      )}
      {pageState === "ready" && questions.length === 0 && (
        <section className={styles.messageCard}>
          <h2>এখনো কোনো প্রশ্ন রাখা হয়নি</h2>
          <p>কোনো প্রশ্নে <strong>পরে দেখব</strong> চাপলে সেটি এখানে পাবেন।</p>
          <Link className={styles.primaryLink} href="/prepare">বিষয় বেছে নিন</Link>
        </section>
      )}
      {pageState === "ready" && questions.length > 0 && (
        <QuestionPracticeList
          questions={questions}
          onToggleSaved={removeSavedQuestion}
          onAccessError={(status) => setPageState(status === 401 ? "unauthenticated" : "subscription-required")}
        />
      )}
    </main>
  );
}
