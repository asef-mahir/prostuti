"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./progress.module.css";

export default function ProgressClient({ mode = "mock" }) {
  const [state, setState] = useState("loading");
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const [cancelState, setCancelState] = useState("idle");
  const [cancelMessage, setCancelMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProgress() {
      try {
        const response = await fetch("/api/progress", { cache: "no-store" });
        const result = await response.json();

        if (!active) return;
        if (response.status === 401) {
          setState("unauthenticated");
          return;
        }
        if (!response.ok) throw new Error("অগ্রগতি লোড করা যায়নি। আবার চেষ্টা করুন।");

        setProgress(result);
        setState(result.hasAttempts ? "ready" : "empty");
      } catch (loadError) {
        if (!active) return;
        setError(loadError.message || "অগ্রগতি লোড করা যায়নি। আবার চেষ্টা করুন।");
        setState("error");
      }
    }

    loadProgress();
    return () => {
      active = false;
    };
  }, []);

  async function cancelSubscription() {
    if (!window.confirm("আপনি কি PROSTUTI সাবস্ক্রিপশন বাতিল করতে চান?")) return;

    setCancelState("busy");
    setCancelMessage("");

    try {
      const response = await fetch("/api/auth/subscription/unregister", { method: "POST" });
      const result = await response.json();

      if (!response.ok || result.unsubscribed !== true) {
        throw new Error(result.error || "সাবস্ক্রিপশন বাতিল করা যায়নি। আবার চেষ্টা করুন।");
      }

      setProgress((current) => ({
        ...current,
        subscriptionStatus: result.subscriptionStatus,
      }));
      setCancelMessage(
        result.alreadyUnregistered
          ? "আপনার সাবস্ক্রিপশন আগেই বাতিল করা হয়েছে।"
          : "আপনার সাবস্ক্রিপশন বাতিল হয়েছে।",
      );
      setCancelState("done");
    } catch (cancelError) {
      setCancelMessage(cancelError.message || "সাবস্ক্রিপশন বাতিল করা যায়নি। আবার চেষ্টা করুন।");
      setCancelState("error");
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <span className={styles.headerLabel}>আপনার অগ্রগতি</span>
      </header>

      <section className={styles.card} aria-labelledby="progress-title">
        <p className={styles.eyebrow}>BCS প্রস্তুতি</p>
        <h1 id="progress-title">অগ্রগতি</h1>

        {state === "loading" && <p className={styles.message}>অগ্রগতি লোড হচ্ছে…</p>}
        {state === "unauthenticated" && (
          <div className={styles.messageBlock}>
            <p>অগ্রগতি দেখতে আগে সাইন ইন করুন।</p>
            <Link className={styles.primaryLink} href="/login">সাইন ইন</Link>
          </div>
        )}
        {state === "error" && <p className={styles.error} role="alert">{error}</p>}
        {state === "empty" && (
          <div className={styles.messageBlock}>
            <p className={styles.emptyTitle}>এখনও কোনো কুইজ সম্পন্ন হয়নি</p>
            <p className={styles.message}>প্রথম কুইজটি শেষ করলে এখানে আপনার অগ্রগতি দেখা যাবে।</p>
            <Link className={styles.primaryLink} href="/quiz">কুইজ শুরু করুন</Link>
          </div>
        )}
        {state === "ready" && progress && (
          <>
            <div className={styles.metrics}>
              <article className={styles.metric}>
                <span>সম্পন্ন কুইজ</span>
                <strong>{progress.completedQuizCount}</strong>
              </article>
              <article className={styles.metric}>
                <span>সামগ্রিক নির্ভুলতা</span>
                <strong>{progress.overallAccuracyPercent}%</strong>
              </article>
            </div>
            <p className={styles.message}>
              মোট {progress.totalQuestions}টি প্রশ্নের মধ্যে {progress.totalCorrect}টির উত্তর সঠিক।
            </p>
            <Link className={styles.primaryLink} href="/quiz">আরেকটি কুইজ শুরু করুন</Link>
          </>
        )}

        {mode === "applink" && progress?.subscriptionStatus && (
          <section className={styles.subscriptionPanel} aria-labelledby="subscription-title">
            <h2 id="subscription-title">সাবস্ক্রিপশন</h2>
            {progress.subscriptionStatus === "UNREGISTERED" ? (
              <p className={styles.subscriptionMessage}>সাবস্ক্রিপশন সক্রিয় নেই।</p>
            ) : (
              <>
                <p className={styles.subscriptionMessage}>
                  বর্তমান অবস্থা: {progress.subscriptionStatus}
                </p>
                <button
                  className={styles.cancelButton}
                  type="button"
                  onClick={cancelSubscription}
                  disabled={cancelState === "busy"}
                >
                  {cancelState === "busy" ? "বাতিল করা হচ্ছে…" : "সাবস্ক্রিপশন বাতিল করুন"}
                </button>
              </>
            )}
            {cancelMessage && (
              <p className={cancelState === "error" ? styles.error : styles.subscriptionMessage} role="status">
                {cancelMessage}
              </p>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
