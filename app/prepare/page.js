import PrepareClient from "./prepare-client.js";
import { requireSessionUserId } from "../../lib/auth/require-session.js";

export const metadata = {
  title: "বিষয়ভিত্তিক অনুশীলন — PROSTUTI",
  description: "বিসিএস প্রিলিমিনারির বিষয় ও টপিক ধরে প্রশ্ন দেখুন।",
};

export default async function PreparePage() {
  await requireSessionUserId();
  return <PrepareClient />;
}
