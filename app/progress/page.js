import ProgressClient from "./progress-client.js";
import { requireSessionUserId } from "../../lib/auth/require-session.js";

export const metadata = {
  title: "আপনার অগ্রগতি — PROSTUTI",
  description: "আপনার সম্পন্ন BCS কুইজ ও সামগ্রিক নির্ভুলতা দেখুন।",
};

export default async function ProgressPage() {
  await requireSessionUserId();
  return <ProgressClient />;
}
