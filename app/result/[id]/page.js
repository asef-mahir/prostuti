import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../../../lib/auth/session.js";
import { prisma } from "../../../lib/prisma.js";
import styles from "./result.module.css";

export const metadata = {
  title: "কুইজের ফলাফল — PROSTUTI",
  description: "আপনার BCS অনুশীলনের ফলাফল ও ব্যাখ্যা দেখুন।",
};

export default async function ResultPage({ params }) {
  const { id: attemptId } = await params;
  const cookieStore = await cookies();
  const userId = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!userId) redirect("/login");

  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: attemptId, userId, status: "completed" },
    select: {
      id: true,
      score: true,
      total: true,
      questionIds: true,
      answers: true,
    },
  });

  if (!attempt) notFound();

  const questions = await prisma.question.findMany({
    where: { id: { in: attempt.questionIds } },
    select: {
      id: true,
      prompt: true,
      options: true,
      correctOptionIndex: true,
      explanation: true,
      sourceNote: true,
    },
  });
  const questionsById = new Map(questions.map((question) => [question.id, question]));
  const answers = Array.isArray(attempt.answers) ? attempt.answers : [];
  const answersById = new Map(answers.map((answer) => [answer.questionId, answer.selectedOptionIndex]));
  const review = attempt.questionIds.map((questionId) => {
    const question = questionsById.get(questionId);
    if (!question) return null;

    const selectedOptionIndex = answersById.get(questionId) ?? null;
    return {
      ...question,
      selectedOptionIndex,
      isCorrect: selectedOptionIndex === question.correctOptionIndex,
    };
  });

  if (review.some((question) => question === null)) notFound();

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <nav className={styles.headerActions} aria-label="অ্যাকাউন্ট">
          <span className={styles.headerLabel}>কুইজের ফলাফল</span>
          <Link className={styles.subscriptionLink} href="/subscription">সাবস্ক্রিপশন</Link>
        </nav>
      </header>

      <section className={styles.summary} aria-labelledby="result-title">
        <p className={styles.eyebrow}>সার্ভারে যাচাইকৃত ফলাফল</p>
        <h1 id="result-title">আপনার ফলাফল</h1>
        <p className={styles.score}>
          <strong>{attempt.score ?? 0}</strong>
          <span> / {attempt.total}</span>
        </p>
        <p className={styles.summaryNote}>সঠিক উত্তর ও ব্যাখ্যা নিচে দেখুন।</p>
      </section>

      <section className={styles.review} aria-label="উত্তর ও ব্যাখ্যা">
        {review.map((question, index) => (
          <article className={styles.questionCard} key={question.id}>
            <div className={styles.questionHeading}>
              <span className={styles.number}>প্রশ্ন {index + 1}</span>
              <span className={question.isCorrect ? styles.correctBadge : styles.incorrectBadge}>
                {question.isCorrect ? "সঠিক" : "ভুল / উত্তর দেওয়া হয়নি"}
              </span>
            </div>
            <h2>{question.prompt}</h2>
            <p className={styles.answerLine}>
              আপনার উত্তর: {question.selectedOptionIndex === null
                ? "উত্তর দেননি"
                : question.options[question.selectedOptionIndex]}
            </p>
            <p className={styles.answerLine}>
              সঠিক উত্তর: <strong>{question.options[question.correctOptionIndex]}</strong>
            </p>
            <p className={styles.explanation}>{question.explanation}</p>
            {question.sourceNote && <p className={styles.source}>{question.sourceNote}</p>}
          </article>
        ))}
      </section>

      <nav className={styles.actions} aria-label="পরবর্তী কাজ">
        <Link className={styles.newQuizLink} href="/quiz">আরেকটি কুইজ শুরু করুন</Link>
        <Link className={styles.progressLink} href="/progress">অগ্রগতি দেখুন</Link>
      </nav>
    </main>
  );
}
