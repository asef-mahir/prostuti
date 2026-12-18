import { connection } from "next/server";
import { getAuthMode } from "../../lib/applink/index.js";
import { requireSessionUserId } from "../../lib/auth/require-session.js";
import QuizClient from "./quiz-client.js";

export const metadata = {
  title: "BCS অনুশীলন — PROSTUTI",
  description: "একবারে একটি করে BCS প্রশ্ন অনুশীলন করুন।",
};

export default async function QuizPage() {
  await connection();
  await requireSessionUserId();
  const mode = getAuthMode() === "applink" ? "applink" : "mock";

  return <QuizClient mode={mode} />;
}
