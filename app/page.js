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

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a className={styles.brand} href="#top" aria-label="PROSTUTI home">
          <span className={styles.brandMark} aria-hidden="true">
            প
          </span>
          <span>PROSTUTI</span>
        </a>
        <span className={styles.headerNote}>Made for Bangladesh</span>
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
            <a className={styles.primaryLink} href="/prepare">
              বিষয়ভিত্তিক অনুশীলন শুরু করুন <span aria-hidden="true">→</span>
            </a>
            <a className={styles.secondaryLink} href="/quiz">
              সময়বদ্ধ কুইজ <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p className={styles.heroFootnote}>
            বর্তমানে যাচাইকৃত প্রশ্ন আছে বাংলাদেশ বিষয়াবলিতে; অন্য বিষয়গুলোতে প্রশ্ন যোগ হবে যাচাইয়ের পর।
          </p>
        </div>

        <div className={styles.heroCard} aria-label="বর্তমান প্রশ্নব্যাংকের নমুনা">
          <div className={styles.cardTopline}>
            <span className={styles.liveDot} />
            <span>START WITH A TOPIC</span>
          </div>
          <p className={styles.cardLabel}>বাংলাদেশ বিষয়াবলি</p>
          <div className={styles.questionCount}>
            <strong>২</strong>
            <span>টি টপিক<br />সংবিধান · সুন্দরবন</span>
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
            অন্য বিষয় যোগ হবে প্রশ্ন যাচাইয়ের পর।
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
            <p>২০টি যাচাইকৃত প্রশ্ন</p>
            <div className={styles.topicTags}>
              <span>সংবিধান</span>
              <span>সুন্দরবন</span>
            </div>
          </article>
          <article className={`${styles.coverageCard} ${styles.upcomingCard}`}>
            <span className={styles.coverageTag}>এখনো প্রশ্ন নেই</span>
            <h3>অন্য ৯টি বিষয়</h3>
            <p>পর্যালোচিত প্রশ্নের ব্যাচ যোগ হলে এখানে দেখা যাবে।</p>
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
