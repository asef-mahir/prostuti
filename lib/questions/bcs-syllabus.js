export const BCS_PRELIMINARY_SYLLABUS_URL =
  "https://bpsc.gov.bd/pages/static-pages/691997b3933eb65569dde2bf";

export const BCS_PRELIMINARY_SUBJECTS = [
  { name: "বাংলা ভাষা ও সাহিত্য", marks: 35 },
  { name: "ইংরেজি ভাষা ও সাহিত্য", marks: 35 },
  { name: "বাংলাদেশ বিষয়াবলি", marks: 30 },
  { name: "আন্তর্জাতিক বিষয়াবলি", marks: 20 },
  { name: "ভূগোল (বাংলাদেশ ও বিশ্ব), পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", marks: 10 },
  { name: "সাধারণ বিজ্ঞান", marks: 15 },
  { name: "কম্পিউটার ও তথ্য প্রযুক্তি", marks: 15 },
  { name: "গাণিতিক যুক্তি", marks: 15 },
  { name: "মানসিক দক্ষতা", marks: 15 },
  { name: "নৈতিকতা, মূল্যবোধ ও সু-শাসন", marks: 10 },
];

const TOPIC_GROUP_OVERRIDES = new Map([
  ["পরিবেশ — মানদণ্ড (ix)-এর পরিবেশগত প্রক্রিয়া", "সুন্দরবন"],
]);

export function getQuestionTopicGroup(topic) {
  if (typeof topic !== "string") return "অন্যান্য";

  const normalized = topic.trim();
  if (!normalized) return "অন্যান্য";
  if (TOPIC_GROUP_OVERRIDES.has(normalized)) return TOPIC_GROUP_OVERRIDES.get(normalized);

  const separatorIndex = normalized.indexOf(" — ");
  if (separatorIndex < 0) return normalized;

  const detail = normalized.slice(separatorIndex + 3);
  if (detail.includes("সুন্দরবন")) return "সুন্দরবন";

  return normalized.slice(0, separatorIndex).trim() || "অন্যান্য";
}

export function buildBcsQuestionCatalog(groupedRows) {
  const subjectsByName = new Map();

  for (const row of groupedRows) {
    if (
      typeof row.subject !== "string" ||
      typeof row.topic !== "string" ||
      !Number.isInteger(row._count?._all) ||
      row._count._all < 0
    ) {
      continue;
    }

    const subject = subjectsByName.get(row.subject) ?? new Map();
    const topicGroup = getQuestionTopicGroup(row.topic);
    subject.set(topicGroup, (subject.get(topicGroup) ?? 0) + row._count._all);
    subjectsByName.set(row.subject, subject);
  }

  return BCS_PRELIMINARY_SUBJECTS.map(({ name, marks }) => {
    const topicsByName = subjectsByName.get(name) ?? new Map();
    const topics = [...topicsByName.entries()]
      .map(([topic, questionCount]) => ({ topic, questionCount }))
      .sort((first, second) => first.topic.localeCompare(second.topic, "bn"));

    return {
      name,
      marks,
      questionCount: topics.reduce((total, topic) => total + topic.questionCount, 0),
      topics,
    };
  });
}
