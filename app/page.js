import { cookies } from "next/headers";
import Link from "next/link";
import { getAuthMode } from "../lib/applink/index.js";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../lib/auth/session.js";
import LogoutButton from "./logout-button.js";
import LandingPage from "./landing-page.js";
import styles from "./page.module.css";

export const metadata = {
  title: "PROSTUTI — BCS প্রস্তুতি",
  description: "বিষয় ও টপিক ধরে যাচাইকৃত BCS MCQ অনুশীলন, ব্যাখ্যা, বুকমার্ক ও সময়বদ্ধ কুইজ।",
};

const homeActions = [
  {
    number: "01",
    title: "বিষয়ভিত্তিক অনুশীলন",
    description: "বিষয় ও টপিক ধরে, নিজের গতিতে MCQ অনুশীলন করুন।",
    href: "/prepare",
  },
  {
    number: "02",
    title: "সময়বদ্ধ কুইজ",
    description: "১০টি MCQ-তে সময়ের মধ্যে নিজের প্রস্তুতি যাচাই করুন।",
    href: "/quiz",
  },
  {
    number: "03",
    title: "সংরক্ষিত প্রশ্ন",
    description: "বুকমার্ক করা প্রশ্নগুলো আবার অনুশীলন করুন।",
    href: "/prepare/saved",
  },
  {
    number: "04",
    title: "অগ্রগতি",
    description: "সম্পন্ন কুইজ ও নির্ভুলতার সারাংশ দেখুন।",
    href: "/progress",
  },
];

function SignedInHome({ mode = "mock" }) {
  const isMock = mode === "mock";

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <Link className={styles.headerAction} href="/subscription">সাবস্ক্রিপশন</Link>
      </header>

      <section className={styles.homeIntro} aria-labelledby="home-title">
        <p className={styles.eyebrow}>BCS PRELIMINARY · প্রস্তুতি চালিয়ে যান</p>
        <h1 id="home-title">অনুশীলন বেছে নিন</h1>
        <p className={styles.homeDescription}>
          সাইন ইন সম্পন্ন। যেখান থেকে শুরু করতে চান, সেই অনুশীলনটি বেছে নিন—কোনো কুইজ
          নিজে থেকে শুরু হবে না।
        </p>
        <div className={styles.homeAccount}>
          <span className={styles.modeNotice}>
            {isMock
              ? "মক OTP ডেমো মোড — কোনো বাস্তব SMS বা চার্জ নেই"
              : "AppLink OTP মোড"}
          </span>
          <LogoutButton />
        </div>
      </section>

      <nav className={styles.homeGrid} aria-label="অনুশীলনের ধরন">
        {homeActions.map((action) => (
          <Link className={styles.homeAction} href={action.href} key={action.href}>
            <span className={styles.homeActionNumber}>{action.number}</span>
            <span className={styles.homeActionTitle}>{action.title}</span>
            <span className={styles.homeActionDescription}>{action.description}</span>
            <span className={styles.homeActionArrow} aria-hidden="true">→</span>
          </Link>
        ))}
      </nav>

      <footer className={styles.footer}>
        <Link className={styles.brand} href="/">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <p>প্রস্তুতি — বুঝে অনুশীলন, এক প্রশ্ন করে।</p>
      </footer>
    </main>
  );
}

function readSessionUserId(cookieStore) {
  try {
    return verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  } catch {
    // Fail closed to the login page if the session is invalid or misconfigured.
    return null;
  }
}

export default async function Home() {
  const cookieStore = await cookies();

  if (!readSessionUserId(cookieStore)) {
    return <LandingPage />;
  }

  const mode = getAuthMode() === "applink" ? "applink" : "mock";
  return <SignedInHome mode={mode} />;
}
