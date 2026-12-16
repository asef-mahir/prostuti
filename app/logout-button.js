"use client";

import { useState } from "react";
import styles from "./page.module.css";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("সাইন আউট করা যায়নি। আবার চেষ্টা করুন।");
      }

      // Full reload so a cached signed-in page is not shown after logout.
      window.location.replace("/login");
    } catch (logoutError) {
      setError(logoutError.message || "সাইন আউট করা যায়নি। আবার চেষ্টা করুন।");
      setBusy(false);
    }
  }

  return (
    <span className={styles.logoutArea}>
      <button
        className={styles.logoutButton}
        type="button"
        onClick={logout}
        disabled={busy}
      >
        {busy ? "সাইন আউট হচ্ছে…" : "সাইন আউট"}
      </button>
      {error && <span className={styles.logoutError} role="alert">{error}</span>}
    </span>
  );
}
