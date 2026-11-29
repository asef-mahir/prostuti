"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./subscription.module.css";

const STATUS_LABELS = {
  REGISTERED: "সক্রিয়",
  TRIAL: "ট্রায়াল",
  REG_PENDING: "চার্জ নিশ্চিত হওয়ার অপেক্ষায়",
  TEMPORARY_BLOCKED: "সাময়িকভাবে বন্ধ",
  UNREGISTERED: "বাতিল",
};

export default function SubscriptionClient({ mode = "mock", subscription = null, terms = null }) {
  const [status, setStatus] = useState(subscription?.status ?? null);
  const [canCancel, setCanCancel] = useState(subscription?.canCancel ?? false);
  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");
  const isLive = mode === "applink";

  async function cancelSubscription() {
    if (!window.confirm("সাবস্ক্রিপশন বাতিল করলে ভবিষ্যৎ নবায়ন বন্ধ হবে। আপনি কি নিশ্চিত?")) return;

    setState("busy");
    setMessage("");

    try {
      const response = await fetch("/api/auth/subscription/unregister", { method: "POST" });
      const result = await response.json();

      if (!response.ok || result.unsubscribed !== true) {
        throw new Error(result.error || "সাবস্ক্রিপশন বাতিল করা যায়নি। আবার চেষ্টা করুন।");
      }

      setStatus(result.subscriptionStatus);
      setCanCancel(false);
      setMessage(
        result.alreadyUnregistered
          ? "আপনার সাবস্ক্রিপশন আগেই বাতিল করা হয়েছে।"
          : "আপনার সাবস্ক্রিপশন বাতিল হয়েছে।",
      );
      setState("done");
    } catch (cancelError) {
      setMessage(cancelError.message || "সাবস্ক্রিপশন বাতিল করা যায়নি। আবার চেষ্টা করুন।");
      setState("error");
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <Link className={styles.backLink} href="/progress">অগ্রগতিতে ফিরে যান</Link>
      </header>

      <section className={styles.card} aria-labelledby="subscription-title">
        <p className={styles.eyebrow}>অ্যাকাউন্ট</p>
        <h1 id="subscription-title">সাবস্ক্রিপশন</h1>

        {!isLive ? (
          <div className={styles.notice} role="status">
            <strong>মক ডেমো মোড</strong>
            <p>এখন কোনো বাস্তব AppLink সাবস্ক্রিপশন বা চার্জ নেই। তাই বাতিল করারও কিছু নেই।</p>
          </div>
        ) : subscription ? (
          <div className={styles.subscriptionDetails}>
            {terms && (
              <p className={styles.price}>
                চার্জ: {terms.priceBdt} BDT / {terms.frequencyLabel}
              </p>
            )}
            <p className={styles.statusLine}>
              বর্তমান অবস্থা: {STATUS_LABELS[status] ?? status ?? "অজানা"}
            </p>
            {status === "UNREGISTERED" ? (
              <p className={styles.note}>আপনার সাবস্ক্রিপশন সক্রিয় নেই।</p>
            ) : canCancel ? (
              <button
                className={styles.cancelButton}
                type="button"
                onClick={cancelSubscription}
                disabled={state === "busy"}
              >
                {state === "busy" ? "বাতিল করা হচ্ছে…" : "সাবস্ক্রিপশন বাতিল করুন"}
              </button>
            ) : (
              <p className={styles.note}>
                বাতিলের তথ্য পাওয়া যাচ্ছে না। সহায়তার জন্য PROSTUTI-র সঙ্গে যোগাযোগ করুন।
              </p>
            )}
          </div>
        ) : (
          <p className={styles.note}>আপনার জন্য কোনো AppLink সাবস্ক্রিপশন তথ্য পাওয়া যায়নি।</p>
        )}

        {message && (
          <p className={state === "error" ? styles.error : styles.success} role="status">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
