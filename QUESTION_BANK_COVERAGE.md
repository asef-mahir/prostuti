# BCS preliminary question-bank coverage

Snapshot from the local active seed and shared database on 16 December 2026: both now contain 277 verified active questions. Q141 and Q150 remain inactive review records, and the 61 originally flagged 50th BCS records are absent. The public subject catalog reads from this shared database; the landing-page count update is included in the current follow-up release.

The ten subject names and mark weights follow the [official BPSC BCS examination page](https://bpsc.gov.bd/pages/static-pages/691997b3933eb65569dde2bf).

| Preliminary subject | Marks | Verified questions in current seed | Current topic coverage |
| --- | ---: | ---: | --- |
| বাংলা ভাষা ও সাহিত্য | 35 | 65 | Existing coverage plus 40 imported 45th/46th BCS questions |
| ইংরেজি ভাষা ও সাহিত্য | 35 | 45 | Existing coverage plus 29 imported 45th/46th BCS questions |
| বাংলাদেশ বিষয়াবলি | 30 | 59 | Existing coverage plus 21 imported 45th BCS questions |
| আন্তর্জাতিক বিষয়াবলি | 20 | 39 | Existing coverage plus 19 imported 45th/46th BCS questions |
| ভূগোল (বাংলাদেশ ও বিশ্ব), পরিবেশ ও দুর্যোগ ব্যবস্থাপনা | 10 | 6 | ভৌত ভূগোল (3); বাংলাদেশের ভূগোল (1); দুর্যোগ ব্যবস্থাপনা (2) |
| সাধারণ বিজ্ঞান | 15 | 16 | ভাইরাস (2); জীববিজ্ঞান (3); রসায়ন (2); পদার্থবিজ্ঞান (3); অন্যান্য 4টি টপিক (6) |
| কম্পিউটার ও তথ্য প্রযুক্তি | 15 | 9 | 8টি কম্পিউটার ও তথ্যপ্রযুক্তি টপিক (9) |
| গাণিতিক যুক্তি | 15 | 5 | জ্যামিতি (1); বীজগণিত (2); অনুপাত ও সমানুপাত (1); অসমতা (1) |
| মানসিক দক্ষতা | 15 | 10 | পরিমাণগত যুক্তি (3); স্থানিক দক্ষতা (2); অন্যান্য 3টি টপিক (5) |
| নৈতিকতা, মূল্যবোধ ও সু-শাসন | 10 | 23 | Existing coverage plus 9 imported 46th BCS questions |
| **মোট** | **200** | **277** | **All ten active subjects have reviewed seed questions** |

## Content review gate

- Keep a question hidden from learners until its subject/topic, options, single correct answer, and explanation have been checked.
- Record a dependable source in `sourceNote` when the question is based on a factual reference.
- Do not set `verified: true` for AI-drafted questions until the team has manually fact-checked and answer-checked them.
- Add questions in reviewable batches; prefer filling syllabus gaps over adding more questions to already-covered topics.

## Reviewed batch — 48th Special BCS (Health), general section

Two general-section question concepts were taken from the supplied 48th Special BCS (Health) paper; medical items were excluded. The solution PDF was used only to identify the candidates, not as an answer authority. The UN admission date was checked against the [UN Member States list](https://www.un.org/en/about-us/member-states), and the virus characteristic against [OpenStax Microbiology, 6.1 Viruses](https://openstax.org/books/microbiology/pages/6-1-viruses). Both seed entries include their primary-source citations.

## 50th BCS Preliminary paper import

The supplied DOCX question transcription (`D:\Downloads\pdf to docx\50th_BCS_Preliminary_200_Questions.docx`) contains all 200 numbered items. The user flagged 61 entries for omission; the other 139 were initially confirmed by the user, then Q141 and Q150 were additionally parked outside the active seed per the user's latest decision. The active bank now has 137 of those items plus the 22 earlier questions (159 total). The two parked questions remain in the review export, not in learner catalog responses. The retained items are categorized by subject matter into the same topic groups as the existing bank; exam-paper name is retained only in provenance. The DOCX says it is a LiveMCQ conversion rather than an official BPSC paper/key. Original omissions and the two parked review numbers are recorded in `data/seed-50th-bcs-questions.js`.

Continue adding only small, manually reviewed batches with confirmed answers, concise explanations, and dependable sources. Do not add questions solely to increase the coverage counts.

## Imported batch — 45th and 46th BCS Preliminary

The supplied [paraphrased question set](data/45th-46th-bcs-verified-questions-source.md) contributes 118 active seed records: 40 Bangla, 29 English, 21 Bangladesh affairs, 19 international affairs, and 9 ethics/governance questions. Its two exclusions (curated items 78 and 112) remain excluded. These are paraphrased reconstructions checked in the supplied document against question reproductions and references; the answer archives are secondary sources, not official BPSC keys. The checked answers—not archive keys—are used for Q35 (`pretentious`) and Q80 (`preposition`). The source note on every imported record preserves the non-official-key caveat.

After user authorization, only the 118 new question IDs were inserted into shared Supabase (using duplicate-safe create-only insertion); all 118 were verified present and verified. Existing question rows and learner data were not changed. The Vercel subject catalog uses this shared database, and the landing-page disclosure is updated to match.
