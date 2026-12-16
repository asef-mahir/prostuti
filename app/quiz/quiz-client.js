"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getTimerAction,
  QUESTION_TARGET_SECONDS,
  QUIZ_DURATION_SECONDS,
  QUIZ_SIZE,
} from "../../lib/quiz/rules.js";
import styles from "./quiz.module.css";

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"];

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function QuizClient({ mode = "mock" }) {
  const isLive = mode === "applink";
  const router = useRouter();
  const [state, setState] = useState("ready");
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState(QUESTION_TARGET_SECONDS);
  const [attemptSecondsLeft, setAttemptSecondsLeft] = useState(QUIZ_DURATION_SECONDS);
  const [questionDeadline, setQuestionDeadline] = useState(0);
  const [attemptDeadline, setAttemptDeadline] = useState(0);
  const [error, setError] = useState("");
  const submitInFlight = useRef(false);
  const autoSubmitPaused = useRef(false);
  const handledTimerActions = useRef(new Set());
  const submitAnswersRef = useRef(null);

  useEffect(() => {
    if (state !== "active" || !questionDeadline || !attemptDeadline) return undefined;

    const updateTimer = () => {
      const now = Date.now();
      const questionRemaining = Math.max(0, Math.ceil((questionDeadline - now) / 1000));
      const attemptRemaining = Math.max(0, Math.ceil((attemptDeadline - now) / 1000));
      setQuestionSecondsLeft(questionRemaining);
      setAttemptSecondsLeft(attemptRemaining);

      const action = getTimerAction({
        questionSecondsLeft: questionRemaining,
        attemptSecondsLeft: attemptRemaining,
        questionIndex,
        questionCount: questions.length,
      });
      if (action === "wait") return;

      const actionKey = attemptRemaining === 0
        ? `attempt:${attemptDeadline}`
        : `question:${questionDeadline}`;
      if (handledTimerActions.current.has(actionKey)) return;
      handledTimerActions.current.add(actionKey);

      if (action === "advance") {
        setQuestionIndex((index) => Math.min(questions.length - 1, index + 1));
        setQuestionDeadline(Date.now() + QUESTION_TARGET_SECONDS * 1000);
        return;
      }

      if (autoSubmitPaused.current) return;
      submitAnswersRef.current?.();
    };
    updateTimer();
    const timerId = window.setInterval(updateTimer, 250);

    return () => window.clearInterval(timerId);
  }, [state, attemptId, questionDeadline, attemptDeadline, questionIndex, questions.length]);

  function moveToQuestion(nextIndex) {
    setQuestionIndex(nextIndex);
    setQuestionDeadline(Date.now() + QUESTION_TARGET_SECONDS * 1000);
  }

  async function startQuiz() {
    setState("starting");
    setError("");

    try {
      const response = await fetch("/api/quiz/start", { method: "POST" });
      const result = await response.json();

      if (response.status === 401) {
        setError("অনুশীলন শুরু করতে আগে সাইন ইন করুন।");
        setState("unauthenticated");
        return;
      }
      if (!response.ok) {
        throw new Error("কুইজ শুরু করা যায়নি। আবার চেষ্টা করুন।");
      }

      setAttemptId(result.attemptId);
      setQuestions(result.questions);
      setQuestionIndex(0);
      setAnswers({});
      setError("");
      submitInFlight.current = false;
      autoSubmitPaused.current = false;
      handledTimerActions.current.clear();
      const parsedStartedAt = Date.parse(result.startedAt);
      const startedAt = Number.isFinite(parsedStartedAt) ? parsedStartedAt : Date.now();
      setQuestionDeadline(Date.now() + QUESTION_TARGET_SECONDS * 1000);
      setAttemptDeadline(startedAt + QUIZ_DURATION_SECONDS * 1000);
      setQuestionSecondsLeft(QUESTION_TARGET_SECONDS);
      setAttemptSecondsLeft(Math.max(0, Math.ceil((startedAt + QUIZ_DURATION_SECONDS * 1000 - Date.now()) / 1000)));
      setState("active");
    } catch (startError) {
      setError(startError.message || "কুইজ শুরু করা যায়নি। আবার চেষ্টা করুন।");
      setState("error");
    }
  }

  const submitAnswers = useCallback(async () => {
    if (!attemptId || submitInFlight.current) return;
    submitInFlight.current = true;
    setState("submitting");
    setError("");

    const submittedAnswers = Object.entries(answers).map(([questionId, selectedOptionIndex]) => ({
      questionId,
      selectedOptionIndex,
    }));

    try {
      const response = await fetch(`/api/quiz/${encodeURIComponent(attemptId)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: submittedAnswers }),
      });

      if (response.status === 401) {
        setError("সেশন শেষ হয়েছে। আবার সাইন ইন করুন।");
        setState("unauthenticated");
        return;
      }
      if (response.status === 410) {
        setError("কুইজের সময় শেষ হয়েছে। নতুন করে শুরু করুন।");
        setState("error");
        return;
      }
      const result = await response.json();

      if (response.status === 409 && result.alreadyCompleted) {
        router.push(`/result/${encodeURIComponent(attemptId)}`);
        return;
      }
      if (!response.ok) {
        setError(result.error || "উত্তর জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
        autoSubmitPaused.current = true;
        setState(response.status === 410 ? "error" : "active");
        return;
      }

      router.push(`/result/${encodeURIComponent(attemptId)}`);
    } catch (submitError) {
      setError(submitError.message || "উত্তর জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
      autoSubmitPaused.current = true;
      setState("active");
    } finally {
      submitInFlight.current = false;
    }
  }, [answers, attemptId, router]);

  useEffect(() => {
    submitAnswersRef.current = submitAnswers;
  }, [submitAnswers]);

  const question = questions[questionIndex];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link className={styles.brand} href="/">
          <span className={styles.brandMark} aria-hidden="true">প</span>
          <span>PROSTUTI</span>
        </Link>
        <nav className={styles.headerActions} aria-label="অ্যাকাউন্ট">
          <span className={styles.headerLabel}>BCS অনুশীলন</span>
          <Link className={styles.subscriptionLink} href="/subscription">সাবস্ক্রিপশন</Link>
        </nav>
      </header>

      {state === "ready" || state === "starting" || state === "unauthenticated" || state === "error" ? (
        <section className={styles.startCard} aria-labelledby="quiz-title">
          <p className={styles.eyebrow}>১০টি প্রশ্ন · প্রতি প্রশ্নে লক্ষ্য ১৫ সেকেন্ড</p>
          <h1 id="quiz-title">অনুশীলন শুরু করুন</h1>
          <p className={styles.description}>
            একবারে একটি প্রশ্নের উত্তর বেছে নিন। জমা দেওয়ার পর সার্ভার ফলাফল হিসাব করবে।
          </p>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {state === "unauthenticated" ? (
            <Link className={styles.primaryButton} href="/login">সাইন ইন করুন</Link>
          ) : (
            <button className={styles.primaryButton} type="button" onClick={startQuiz} disabled={state === "starting"}>
              {state === "starting" ? "প্রশ্ন প্রস্তুত হচ্ছে…" : "কুইজ শুরু করুন"}
            </button>
          )}
          <p className={styles.mockNote}>
            {isLive
              ? "সাইন-ইন AppLink OTP-এর মাধ্যমে হয়; কোড যাচাই হলে সাবস্ক্রিপশন সক্রিয় হয়।"
              : "সাইন-ইন বর্তমানে মক OTP মোডে চলে; কোনো SMS পাঠানো হয় না।"}
          </p>
        </section>
      ) : (
        <section className={styles.quiz} aria-labelledby="question-title">
          <div className={styles.quizTopline}>
            <div>
              <p className={styles.eyebrow}>বাংলাদেশ বিষয়াবলি</p>
              <p className={styles.progress}>প্রশ্ন {questionIndex + 1} / {QUIZ_SIZE}</p>
            </div>
            <div className={styles.timerPair}>
              <div className={styles.timer} aria-label={`এই প্রশ্নের লক্ষ্য সময় ${formatTime(questionSecondsLeft)}`}>
                <span>প্রশ্নের সময়</span>
                <strong>{formatTime(questionSecondsLeft)}</strong>
              </div>
              <div className={styles.totalTimer} aria-label={`মোট অবশিষ্ট সময় ${formatTime(attemptSecondsLeft)}`}>
                <span>মোট সময়</span>
                <strong>{formatTime(attemptSecondsLeft)}</strong>
              </div>
            </div>
          </div>

          <div className={styles.progressTrack} aria-hidden="true">
            <span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} />
          </div>

          {question && (
            <>
              <p className={styles.questionTopic}>{question.topic}</p>
              <h1 id="question-title" className={styles.questionText}>{question.prompt}</h1>
              <div className={styles.options} role="group" aria-label="উত্তরের বিকল্প">
                {question.options.map((option, optionIndex) => {
                  const selected = answers[question.id] === optionIndex;
                  return (
                    <button
                      className={`${styles.option} ${selected ? styles.optionSelected : ""}`}
                      type="button"
                      key={`${question.id}-${optionIndex}`}
                      aria-pressed={selected}
                      onClick={() => setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }))}
                    >
                      <span className={styles.optionLabel}>{OPTION_LABELS[optionIndex]}</span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className={styles.quizControls}>
            <button
              className={styles.secondaryButton}
              type="button"
              onClick={() => moveToQuestion(Math.max(0, questionIndex - 1))}
              disabled={questionIndex === 0 || state === "submitting"}
            >
              ← আগের প্রশ্ন
            </button>
            {questionIndex < questions.length - 1 && !error ? (
              <button
                className={styles.primaryButton}
                type="button"
                onClick={() => moveToQuestion(Math.min(questions.length - 1, questionIndex + 1))}
                disabled={state === "submitting"}
              >
                পরের প্রশ্ন →
              </button>
            ) : (
              <button className={styles.primaryButton} type="button" onClick={submitAnswers} disabled={state === "submitting"}>
                {state === "submitting" ? "সার্ভারে জমা হচ্ছে…" : error ? "আবার জমা দিন" : "উত্তর জমা দিন"}
              </button>
            )}
          </div>

          {error && <p className={styles.error} role="alert">{error}</p>}
          <p className={styles.timerNote}>
            টাইমারটি শুধু প্রদর্শনের জন্য। উত্তর জমা ও সময় যাচাই সার্ভারে হবে।
          </p>
        </section>
      )}
    </main>
  );
}
