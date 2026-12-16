import { cookies } from "next/headers";
import Link from "next/link";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../lib/auth/session.js";
import styles from "./page.module.css";

const features = [
  {
    number: "01",
    title: "বিষয় ও টপিক ধরে পড়ুন",
    description: "বর্তমানে বাংলাদেশ বিষয়াবলি থেকে শুরু করুন; প্রশ্নগুলো টপিক ধরে সাজানো।",
  },
  {
    number: "02",
    title: "উত্তর যাচাইয়ের পর ব্যাখ্যা",
    description: "নিজে উত্তর বেছে জমা দিন। তারপর দেখুন কোনটি সঠিক, আর কেন।",
  },
  {
    number: "03",
    title: "প্রশ্ন বুকমার্ক করুন",
    description: "আবার অনুশীলন করতে চান এমন প্রশ্ন রাখুন সংরক্ষিত প্রশ্নে।",
  },
  {
    number: "04",
    title: "সময়বদ্ধ কুইজও আছে",
    description: "১০টি MCQ-তে নিজের গতি যাচাই করুন; ফল ও ব্যাখ্যা পাবেন শেষে।",
  },
];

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

function SignedInHome() {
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
        <p>
          সাইন ইন সম্পন্ন। যেখান থেকে শুরু করতে চান, সেই অনুশীলনটি বেছে নিন—কোনো কুইজ
          নিজে থেকে শুরু হবে না।
        </p>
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

function PublicLanding() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a className={styles.brand} href="#top" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">
            প
          </span>
          <span>PROSTUTI</span>
        </a>
        <Link className={styles.headerAction} href="/login">সাইন ইন / OTP</Link>
      </header>

      <section className={styles.hero} id="top" aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>BCS PRELIMINARY · বিষয় ধরে প্রস্তুতি</p>
          <h1 id="hero-title">
            শুধু উত্তর নয়—
            <br />
            <span>কেন, সেটাও জানুন।</span>
          </h1>
          <p className={styles.heroDescription}>
            বিষয় ও টপিক বেছে MCQ অনুশীলন করুন। উত্তর জমা দেওয়ার পর ব্যাখ্যা
            দেখুন, দরকারি প্রশ্ন বুকমার্ক করুন, অথবা সময়বদ্ধ কুইজে নিজের গতি যাচাই করুন।
          </p>
          <div className={styles.heroActions}>
            <a className={styles.primaryLink} href="/login">
              সাইন ইন করে শুরু করুন <span aria-hidden="true">→</span>
            </a>
            <a className={styles.secondaryLink} href="/quiz">
              সময়বদ্ধ কুইজ <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p className={styles.heroFootnote}>
            বর্তমানে BCS প্রিলিমিনারির ১০টি বিষয়েই ২৭৭টি যাচাইকৃত প্রশ্ন আছে।
          </p>
        </div>

        <div className={styles.heroCard} aria-label="বর্তমান প্রশ্নব্যাংকের নমুনা">
          <div className={styles.cardTopline}>
            <span className={styles.liveDot} />
            <span>START WITH A TOPIC</span>
          </div>
          <p className={styles.cardLabel}>বাংলাদেশ বিষয়াবলি</p>
          <div className={styles.questionCount}>
            <strong>১৬</strong>
            <span>টি টপিক<br />সংবিধান · সুন্দরবন · অর্থনীতি</span>
          </div>
          <div className={styles.cardDivider} />
          <div className={styles.sessionMeta}>
            <span>বিষয়ভিত্তিক অনুশীলন</span>
            <strong>সময়চাপ ছাড়া</strong>
          </div>
          <div className={styles.sessionMeta}>
            <span>সময়বদ্ধ কুইজ</span>
            <strong>১০টি MCQ</strong>
          </div>
          <p className={styles.previewNote}>
            ১০টি বিষয়েই প্রশ্ন অনুশীলন করুন।
          </p>
          <span className={styles.cardDecoration} aria-hidden="true">
            প্রস্তুতি
          </span>
        </div>
      </section>

      <section className={styles.features} id="practice" aria-labelledby="features-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>অনুশীলনের ধরন</p>
          <h2 id="features-title">প্রস্তুতি আপনার নিয়মে।</h2>
        </div>
        <div className={styles.featureGrid}>
          {features.map((feature) => (
            <article className={styles.feature} key={feature.number}>
              <span className={styles.featureNumber}>{feature.number}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.coverage} aria-labelledby="coverage-title">
        <div className={styles.coverageIntro}>
          <p className={styles.eyebrow}>প্রশ্নব্যাংকের বর্তমান কভারেজ</p>
          <h2 id="coverage-title">যাচাইকৃত প্রশ্ন, বিষয় ধরে।</h2>
          <p>
            অসম্পূর্ণ বা যাচাই না করা প্রশ্ন প্রকাশ করা হয় না। বিষয়তালিকায় কোনগুলোতে
            প্রশ্ন আছে এবং কোনগুলোতে এখনো যোগ হয়নি—দুটিই স্পষ্ট দেখুন।
          </p>
          <a className={styles.coverageLink} href="/prepare">
            বিষয় ও টপিক দেখুন <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className={styles.coverageGrid}>
          <article className={`${styles.coverageCard} ${styles.availableCard}`}>
            <span className={styles.coverageTag}>এখন অনুশীলন করুন</span>
            <h3>বাংলাদেশ বিষয়াবলি</h3>
            <p>৫৯টি যাচাইকৃত প্রশ্ন</p>
            <div className={styles.topicTags}>
              <span>সংবিধান</span>
              <span>সুন্দরবন</span>
              <span>বাংলাদেশের অর্থনীতি</span>
              <span>কৃষি</span>
            </div>
          </article>
          <article className={`${styles.coverageCard} ${styles.availableCard}`}>
            <span className={styles.coverageTag}>এখন অনুশীলন করুন</span>
            <h3>আন্তর্জাতিক বিষয়াবলি ও সাধারণ বিজ্ঞান</h3>
            <p>৫৫টি যাচাইকৃত প্রশ্ন</p>
            <div className={styles.topicTags}>
              <span>জাতিসংঘ</span>
              <span>জলবায়ু কূটনীতি</span>
              <span>ভাইরাস</span>
              <span>জীববিজ্ঞান</span>
            </div>
          </article>
          <article className={`${styles.coverageCard} ${styles.availableCard}`}>
            <span className={styles.coverageTag}>এখন অনুশীলন করুন</span>
            <h3>অন্য ৭টি বিষয়</h3>
            <p>১৬৩টি যাচাইকৃত প্রশ্ন</p>
            <div className={styles.topicTags}>
              <span>বাংলা</span>
              <span>সাহিত্য</span>
              <span>English Literature</span>
              <span>ভূগোল</span>
              <span>কম্পিউটার নেটওয়ার্ক</span>
              <span>পরিমাণগত যুক্তি</span>
              <span>স্থানিক দক্ষতা</span>
              <span>সুশাসন</span>
              <span>মূল্যবোধ</span>
            </div>
          </article>
        </div>
      </section>

      <footer className={styles.footer}>
        <a className={styles.brand} href="#top">
          <span className={styles.brandMark} aria-hidden="true">
            প
          </span>
          <span>PROSTUTI</span>
        </a>
        <p>প্রস্তুতি — বুঝে অনুশীলন, এক প্রশ্ন করে।</p>
      </footer>
    </main>
  );
}

export default async function Home() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  let hasValidSession = false;

  try {
    hasValidSession = Boolean(verifySessionToken(sessionToken));
  } catch {
    // Fail closed to the public landing page if the session is invalid or misconfigured.
  }

  return hasValidSession ? <SignedInHome /> : <PublicLanding />;
}
