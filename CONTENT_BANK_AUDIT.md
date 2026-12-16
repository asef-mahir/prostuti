# Content-bank search and rescue

## Scope and boundary

- Audited all 161 records that were active before this revision: the 22 earlier questions and 139 retained 50th BCS questions.
- Before the 45th/46th BCS import, the local seed had 159 active questions: 22 earlier questions plus 137 retained 50th BCS questions. The 61 originally flagged numbers remain omitted; Q141 and Q150 are parked in a review export, not the active seed.
- Compared the 139 retained questions with a separate, checked-but-nonofficial 50th BCS transcription/answer page. This was used to find text and option-extraction damage, not as a BPSC answer key.
- Before repairs, that comparison found prompt/choice transcription differences in 98 of 139 records, including 55 option lists. It also exposed 20 cases where the selected answer text did not match the cross-check's answer text; two were actual answer-index errors (Q40 and Q46), while the others involved OCR-damaged or merged choice text.
- At the end of the initial audit, corrections were local only. After the user finalized Q19/Q126/Q132/Q145 and authorized release, the 159-question seed was applied to the shared database and pushed in commit `f9a949f`; the live page was verified to show the updated coverage.

## Repairs made locally

- Restored the 139 retained questions' prompt and choice text from the clean cross-check where the DOCX transcription had OCR/encoding damage.
- Corrected two answer-index mismatches found by matching the answer text to the actual option: Q40 (`dullness`) and Q46 (`twilit`).
- Reconstructed Q29's original author choices after an adjacent spelling question had been merged into its prompt and options.
- Repaired the reported-speech question (Q31), including quotation boundaries and its OCR-damaged option.
- Repaired Q60's `a`/`৪` and `die`/`016` transcription errors.
- Recovered damaged math notation and choices in Q63, Q64, Q66, Q68, Q70, and Q93; clarified the equal-perimeter geometry stem in Q82.
- Restored the GPS stem (Q110), removed the unrelated trailing fragment in Q124, and repaired other clearly corrupted names, acronyms, option text, and explanations.
- Narrowed Q119 to mRNA vaccines so its keyed mRNA mechanism is the single correct answer.
- Corrected Q159 to Berlin, not Bonn, using the official [UNFCCC COP1 record](https://unfccc.int/conference/berlin-climate-change-conference-march-1995); the source transcription's answer choice conflicted with its own Berlin explanation.
- Rewrote the 139 imported explanations as concise rationales to remove OCR debris and promotional text.
- Applied the user's publication-ready wording, choices, keys and explanations for Q19, Q126, Q132 and Q145.
- Removed Q141 and Q150 from the active seed and preserved both in `fiftiethBcsReviewQuestions` for review. The authorized reseed marked their database rows `verified: false` without deleting them.

## Finalized content and review handoff

These details explain the final dispositions. The supplied 50th-paper solution pages are secondary references, not BPSC answer keys; statutes and official-institution links are primary sources.

### Q19 — finalized; retain

**Stem:** `'ময়দান, মুনাফা, বই' শব্দ তিনটি কোন্ ভাষা থেকে আগত?`

**Choices:** ক) উর্দু · খ) ফারসি · গ) আরবি · ঘ) পর্তুগীজ
**Current key:** গ) আরবি

The supplied solution attributes all three to Arabic and cites the *Bangla Academy Modern Bengali Dictionary*. The user finalized this attribution and supplied the editorial note preferring the original dictionary edition if a direct scan becomes available. Cross-check pages: [bd3schools Q19](https://bd3schools.com/questions/10530-50th-bcs-question-19) and [LiveMCQ source page](https://web.livemcq.com/50th-bcs-preliminary-question-solution-2026).

### Q126 — finalized; retain with trade-based stem

**Stem:** `নিচের কোনটি বাণিজ্যভিত্তিক মুদ্রাপাচারের প্রচলিত কৌশল নয়?`

**Choices:** ক) রপ্তানি পণ্যের অবমূল্যায়ন (Under-invoicing) · খ) আমদানি পণ্যের অধিক মূল্য নির্ধারণ (Over-invoicing) · গ) আয়কর ফাঁকি দেওয়া · ঘ) অবৈধ চ্যানেলে বিদেশে টাকা পাঠানো
**Key:** গ) আয়কর ফাঁকি দেওয়া

The user finalized this distinction. The [Money Laundering Prevention Act, 2012](https://bdlaws.minlaw.gov.bd/act-1088.html), section 2, includes tax-related offences as predicate offences; this is distinct from the specific trade-based laundering methods named in the revised stem.

### Q132 — finalized; retain with judicial-appeal distinction

**Stem:** `কোন্ আদালতের সিদ্ধান্তের বিরুদ্ধে সাধারণ আদালতে আপিল বা আবেদন করা যায় না?`

**Choices:** ক) অর্থঋণ আদালত · খ) আন্তর্জাতিক অপরাধ ট্রাইব্যুনাল · গ) সামরিক আদালত · ঘ) সুপ্রিম কোর্টের হাইকোর্ট বিভাগ
**Key:** গ) সামরিক আদালত

The [Army Act, 1952, §133](https://bdlaws.minlaw.gov.bd/act-248/section-7989.html) bars appeal/application to any court against a court-martial decision. Section 131 separately permits petitions within the military chain; the revised stem and explanation distinguish those remedies.

### Q141 — type of right (classification conflict)

**Stem:** `সংবাদপত্রের স্বাধীনতা কোন্ ধরনের অধিকার?`

**Choices:** ক) ব্যাক্তিগত · খ) সামাজিক · গ) রাষ্ট্রীয় · ঘ) নীতিগত
**Prior key:** খ) সামাজিক

**Disposition:** excluded from active seed at the user's direction; preserved only in the review export. [Article 39 of the Constitution](https://bdlaws.minlaw.gov.bd/act-367/section-24587.html) guarantees freedom of the press under Part III, Fundamental Rights, while the supplied answer key classifies it as a social right. The source framework needs clarification before any reconsideration.

### Q145 — finalized; retain with historical-release stem

**Stem:** `বাংলাদেশে ১৯৭০-এর দশকে অবমুক্ত ধানের ও গমের জাতের নাম যথাক্রমে কোনটি?`

**Choices:** ক) হরিধান, রূপালী · খ) ইরাটম, বর্ণালী · গ) ব্রি-শাইল, বলাকা · ঘ) হীরা, উত্তরণ
**Key:** গ) ব্রি-শাইল, বলাকা

The user specifically removed the misleading “high-yielding” claim: Balaka is an older, low-yielding variety and is not currently approved for cultivation. The stem now asks only for historical releases. The [BRRI Knowledge Bank](http://knowledgebank-brri.org/brri-rice-varieties/aman-rice-varieties) lists BR5 (BRRI Shail); [Banglapedia’s Wheat Research Centre entry](https://en.banglapedia.org/index.php/Wheat_Research_Centre) lists Balaka as a wheat variety.

### Q150 — excluded from the active seed

**Stem:** `বাংলাদেশের সংবিধানের রক্ষাকর্তা কে?`

**Choices:** ক) প্রধান বিচারপতি · খ) প্রধানমন্ত্রী · গ) সেনাবাহিনী প্রধান · ঘ) রাষ্ট্রপতি
**Prior key:** ক) প্রধান বিচারপতি

At the user's direction, this item is parked in the review export and not active for learners. The [Supreme Court of Bangladesh Annual Report 2023](https://supremecourt.gov.bd/resources/contents/Annual_Report_2023.pdf) describes the Supreme Court as guardian and final interpreter of the Constitution; the supplied key names the Chief Justice who heads it.

## Checks

The regression suite checks recovered Q19/Q29/Q31/Q40/Q46/Q60/Q82/Q93/Q119/Q126/Q132/Q145/Q150/Q159 decisions, plus common OCR-artifact patterns. The 68-test suite, lint, and production build pass; a scan for the known OCR markers returns zero hits across active prompt/option/explanation fields. This is not a complete independent fact-check of every answer. The final active database count is 159; Q141/Q150 are inactive, and none of the originally flagged questions is present. Production was updated through commit `f9a949f`.

## 45th/46th BCS question import — local seed only

- Added the 118 supplied retained items to `data/seed-45th-46th-bcs-questions.js` and preserved the supplied source document in `data/45th-46th-bcs-verified-questions-source.md`.
- Kept the document's exclusions (curated items 78 and 112) out of the active seed. Used the supplied checked answers, including Q35 (`pretentious`) and Q80 (`preposition`) where those override the archive key.
- Each imported record notes that it is a paraphrased reconstruction and that its solution archive is not an official BPSC answer key.
- The local active seed and shared database now have 277 verified active questions (65 Bangla, 45 English, 59 Bangladesh affairs, 39 international affairs, 23 ethics/governance, and unchanged counts for the other subjects). The 118 new IDs were inserted with duplicate-safe create-only insertion; existing question records, learner data, and the two inactive review rows were left unchanged. Vercel's subject catalog reads this shared database, and the current follow-up release updates the static landing-page figures.
