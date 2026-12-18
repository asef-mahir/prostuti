import TopicStudyClient from "./topic-study-client.js";
import { requireSessionUserId } from "../../../lib/auth/require-session.js";

export const metadata = {
  title: "টপিক অনুশীলন — PROSTUTI",
  description: "বিসিএসের একটি টপিক ধরে সময়চাপ ছাড়া MCQ অনুশীলন করুন।",
};

export default async function TopicPage({ searchParams }) {
  await requireSessionUserId();
  const query = await searchParams;
  const subject = typeof query.subject === "string" ? query.subject : "";
  const topicGroup = typeof query.topicGroup === "string" ? query.topicGroup : "";

  return <TopicStudyClient subject={subject} topicGroup={topicGroup} />;
}
