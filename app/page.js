import styles from "./page.module.css";

const features = [
  {
    number: "01",
    title: "Focused BCS practice",
    description:
      "Build a steady preparation habit with short, exam-focused question sets.",
  },
  {
    number: "02",
    title: "Learn from every answer",
    description:
      "Review explanations after each practice session and understand the reasoning.",
  },
  {
    number: "03",
    title: "See your progress",
    description:
      "Keep track of completed quizzes and your overall accuracy as you improve.",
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
          <p className={styles.eyebrow}>BCS preparation, one step at a time</p>
          <h1 id="hero-title">
            প্রস্তুতি হোক
            <br />
            আরও <span>লক্ষ্যভিত্তিক।</span>
          </h1>
          <p className={styles.heroDescription}>
            A calmer, more focused way to prepare for the Bangladesh Civil
            Service exam. Practice, understand your answers, and keep moving
            forward.
          </p>
          <a className={styles.primaryLink} href="/login">
            বিনামূল্যে অনুশীলন শুরু করুন <span aria-hidden="true">→</span>
          </a>
          <a className={styles.secondaryLink} href="/prepare">
            বিষয়ভিত্তিক অনুশীলন দেখুন <span aria-hidden="true">↗</span>
          </a>
          <p className={styles.heroFootnote}>
            Built around the needs of BCS candidates.
          </p>
        </div>

        <div className={styles.heroCard} aria-label="Practice session preview">
          <div className={styles.cardTopline}>
            <span className={styles.liveDot} />
            <span>YOUR NEXT STUDY SESSION</span>
          </div>
          <p className={styles.cardLabel}>A little practice goes a long way</p>
          <div className={styles.questionCount}>
            <strong>10</strong>
            <span>questions<br />per practice set</span>
          </div>
          <div className={styles.cardDivider} />
          <div className={styles.sessionMeta}>
            <span>Target time</span>
            <strong>15 sec / question</strong>
          </div>
          <div className={styles.sessionMeta}>
            <span>Exam focus</span>
            <strong>BCS</strong>
          </div>
          <p className={styles.previewNote}>
            Practice mode is being prepared for the MVP.
          </p>
          <span className={styles.cardDecoration} aria-hidden="true">
            প্রস্তুতি
          </span>
        </div>
      </section>

      <section className={styles.features} id="practice" aria-labelledby="features-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>A simple way to get started</p>
          <h2 id="features-title">Make every practice session count.</h2>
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

      <section className={styles.plans} aria-labelledby="plans-title">
        <div className={styles.planIntro}>
          <p className={styles.eyebrow}>A preview of what is ahead</p>
          <h2 id="plans-title">Start free. Grow at your own pace.</h2>
          <p>
            The MVP is focused on free BCS practice. A premium option is only a
            future idea—not a feature available today.
          </p>
        </div>
        <div className={styles.planCards}>
          <article className={styles.planCard}>
            <span className={styles.planTag}>MVP FOCUS</span>
            <h3>Free practice</h3>
            <p>Short BCS quiz sessions with answers and explanations.</p>
          </article>
          <article className={`${styles.planCard} ${styles.premiumCard}`}>
            <span className={styles.planTag}>FUTURE TEASER</span>
            <h3>Premium</h3>
            <p>More ways to prepare may come later, based on learner needs.</p>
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
        <p>প্রস্তুতি — a focused start to your BCS journey.</p>
      </footer>
    </main>
  );
}
