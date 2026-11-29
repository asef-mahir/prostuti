import ProgressClient from "./progress-client.js";
import { getAuthMode } from "../../lib/applink/index.js";

export const metadata = {
  title: "আপনার অগ্রগতি — PROSTUTI",
  description: "আপনার সম্পন্ন BCS কুইজ ও সামগ্রিক নির্ভুলতা দেখুন।",
};

export default function ProgressPage() {
  const mode = getAuthMode() === "applink" ? "applink" : "mock";
  return <ProgressClient mode={mode} />;
}
