"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./login.module.css";

const BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

function toBanglaDigits(value) {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)]);
}

export default function LoginClient({ mode = "mock", terms = null }) {
  const router = useRouter();
  const isLive = mode === "applink";
  const [phoneE164, setPhoneE164] = useState("");
  const [code, setCode] = useState("");
  const [developmentCode, setDevelopmentCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [step, setStep] = useState("phone");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const blockedByTerms = isLive && !terms;
  const blockedByConsent = isLive
    ? Boolean(terms) && !consent
    : !consent;

  async function requestOtp(event) {
    event.preventDefault();
    if (blockedByTerms || blockedByConsent) {
      setError(
        isLive
          ? "চার্জে সম্মতি ছাড়া কোড পাঠানো যাবে না।"
          : "ডেমো চালাতে সম্মতি দিন।",
      );
      return;
    }

    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneE164, ...(isLive ? { consent: true } : {}) }),
      });
      const result = await response.json();

      if (response.status === 400) {
        throw new Error(
          "শুধু 019 দিয়ে শুরু হওয়া ১১ সংখ্যার Banglalink নম্বর দিন, যেমন 019XXXXXXXX। +88019XXXXXXXX বা 88019XXXXXXXX ফরম্যাটেও দিতে পারেন।",
        );
      }
      if (response.status === 403) {
        throw new Error("এই নম্বরটি এখনো AppLink পরীক্ষার জন্য চালু হয়নি।");
      }
      if (response.status === 429) {
        throw new Error("অনেকবার কোড চাওয়া হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।");
      }
      if (response.status === 503) {
        throw new Error(
          isLive
            ? "OTP সেবা এখন উপলব্ধ নয়। একটু পরে আবার চেষ্টা করুন।"
            : "মক OTP শুধু স্থানীয় ডেভেলপমেন্টে কাজ করে। বাস্তব AppLink OTP এখনো চালু হয়নি।",
        );
      }
      if (!response.ok) {
        throw new Error("কোডের অনুরোধ করা যায়নি। আবার চেষ্টা করুন।");
      }

      setDevelopmentCode(isLive ? "" : (result.developmentCode ?? ""));
      setStep("code");
    } catch (requestError) {
      setError(requestError.message || "কোডের অনুরোধ করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneE164, code }),
      });
      const result = await response.json();

      if (response.status === 402) {
        throw new Error(
          "সাবস্ক্রিপশন চার্জ এখনো নিশ্চিত হয়নি। ব্যালেন্স চেক করে আবার চেষ্টা করুন।",
        );
      }
      if (response.status === 403) {
        throw new Error("আপনার সাবস্ক্রিপশন সক্রিয় নয়। নতুন কোড নিয়ে আবার চেষ্টা করুন।");
      }
      if (response.status === 503) {
        throw new Error(
          isLive
            ? "OTP সেবা এখন উপলব্ধ নয়। একটু পরে আবার চেষ্টা করুন।"
            : "মক OTP শুধু স্থানীয় ডেভেলপমেন্টে কাজ করে। বাস্তব AppLink OTP এখনো চালু হয়নি।",
        );
      }
      if (response.status === 401) {
        throw new Error(
          isLive
            ? "কোডটি সঠিক নয় বা মেয়াদ শেষ হয়েছে। নতুন কোড নিন।"
            : "কোডটি সঠিক নয়। আবার চেষ্টা করুন।",
        );
      }
      if (!response.ok || !result.authenticated) {
        throw new Error("সাইন ইন করা যায়নি। আবার চেষ্টা করুন।");
      }

      // Replace the login history entry so Back does not reopen OTP, and render
      // the home page using the newly set HttpOnly session cookie.
      router.replace("/");
    } catch (verifyError) {
      setError(verifyError.message || "সাইন ইন করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>
      <Link className={styles.backLink} href="/">
        ← PROSTUTI-তে ফিরে যান
      </Link>

      <section className={styles.card} aria-labelledby="login-title">
        <span className={styles.brandMark} aria-hidden="true">প</span>
        <p className={styles.eyebrow}>BCS প্রস্তুতি</p>
        <h1 id="login-title">{step === "phone" ? "শুরু করুন" : "ফোন নম্বর যাচাই করুন"}</h1>
        <p className={styles.intro}>
          {step === "phone"
            ? "Banglalink 019 নম্বর দিয়ে অনুশীলন শুরু করুন।"
            : isLive
              ? `${phoneE164} নম্বরে কোড পাঠানো হয়েছে।`
              : `${phoneE164} নম্বরের জন্য কোড দিন।`}
        </p>

        {isLive ? (
          <div className={styles.liveNotice} role="note">
            <strong>AppLink OTP</strong>
            <span>আপনার নম্বরে SMS-এ একটি কোড পাঠানো হবে।</span>
          </div>
        ) : (
          <div className={styles.mockNotice} role="note">
            <strong>মক OTP মোড</strong>
            <span>এটি আসল AppLink OTP নয়; কোনো SMS পাঠানো হয় না।</span>
          </div>
        )}

        {step === "phone" ? (
          <form className={styles.form} onSubmit={requestOtp}>
            <label htmlFor="phone">মোবাইল নম্বর (শুধু Banglalink)</label>
            <input
              id="phone"
              name="phoneE164"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="019XXXXXXXX"
              value={phoneE164}
              onChange={(event) => setPhoneE164(event.target.value)}
              required
            />

            {isLive && terms ? (
              <div className={styles.consentBox}>
                <p className={styles.consentPrice}>
                  এই সেবায়{" "}
                  <strong>
                    {toBanglaDigits(terms.priceBdt)} টাকা/{terms.frequencyLabel}
                  </strong>{" "}
                  চার্জ প্রযোজ্য।
                </p>
                <p className={styles.consentHint}>
                  সাইন ইন করার পর সাবস্ক্রিপশন পেজ থেকে যেকোনো সময় বাতিল করতে পারবেন।
                </p>
                <label className={styles.consentCheck} htmlFor="consent">
                  <input
                    id="consent"
                    name="consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                  />
                  <span>আমি চার্জ ও শর্তাবলিতে সম্মত</span>
                </label>
              </div>
            ) : !isLive ? (
              <div className={styles.consentBox}>
                <p className={styles.consentPrice}>ডেমো ব্যবহারের সম্মতি</p>
                <p className={styles.consentHint}>
                  এই ডেমোতে কোনো SMS পাঠানো হবে না বা সাবস্ক্রিপশন চার্জ হবে না।
                </p>
                <label className={styles.consentCheck} htmlFor="demo-acknowledgement">
                  <input
                    id="demo-acknowledgement"
                    name="demoAcknowledgement"
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                  />
                  <span>আমি বুঝেছি, এটি শুধু একটি ডেমো</span>
                </label>
              </div>
            ) : null}

            {blockedByTerms && (
              <p className={styles.error} role="alert">
                চার্জের তথ্য কনফিগার করা নেই। সাইন ইন এখন বন্ধ।
              </p>
            )}

            <button
              className={styles.submitButton}
              type="submit"
              disabled={busy || blockedByTerms || blockedByConsent}
            >
              {busy ? "অনুরোধ করা হচ্ছে…" : isLive ? "কোড পাঠান" : "ডেমো কোড নিন"}
            </button>
          </form>
        ) : (
          <form className={styles.form} onSubmit={verifyOtp}>
            {developmentCode && (
              <div className={styles.codeNotice} role="status">
                ডেমো OTP লিখুন: <strong>{developmentCode}</strong>
              </div>
            )}
            <label htmlFor="otp">৬ সংখ্যার কোড</label>
            <input
              id="otp"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="••••••"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              required
            />
            <button className={styles.submitButton} type="submit" disabled={busy}>
              {busy ? "যাচাই করা হচ্ছে…" : "যাচাই করে এগিয়ে যান"}
            </button>
            <button
              className={styles.backButton}
              type="button"
              onClick={() => {
                setStep("phone");
                setCode("");
                setError("");
              }}
            >
              নম্বর পরিবর্তন করুন
            </button>
          </form>
        )}

        {error && <p className={styles.error} role="alert">{error}</p>}
      </section>
    </main>
  );
}
