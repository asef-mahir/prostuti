import SavedQuestionsClient from "./saved-questions-client.js";

export const metadata = {
  title: "সংরক্ষিত প্রশ্ন — PROSTUTI",
  description: "পরে অনুশীলনের জন্য সংরক্ষণ করা BCS প্রশ্নগুলো দেখুন।",
};

export default function SavedQuestionsPage() {
  return <SavedQuestionsClient />;
}
