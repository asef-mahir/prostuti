# PROSTUTI — two-minute English demo script

**Purpose:** Show the currently deployed BCS preparation experience truthfully. This script uses the production site's clearly labelled mock OTP. Mock OTP sends no SMS and is not evidence of a successful Applink call.

**Before recording**

- Open https://prostuti-alpha.vercel.app in a clean browser window and confirm the landing page loads.
- Use a Banglalink-format `019XXXXXXXX` demo number and the displayed mock code `123456` only if the app requests sign-in. Do not show personal account information.
- Keep browser zoom at 100% and use a readable desktop/mobile width.
- Do not show developer tools, cookies, environment files, credentials, or private database data.

| Time | On screen | Narration |
|---|---|---|
| 0:00–0:12 | Landing page; point out the current coverage disclosure. | “This is PROSTUTI—Bangla-first BCS preparation built for learners who want to understand answers, not just collect scores. The current bank contains 159 verified learner-facing questions across ten BCS subjects.” |
| 0:12–0:28 | Open **বিষয়ভিত্তিক অনুশীলন**; select a subject, then a topic. | “Learners can browse by subject and topic. Selecting a subject reveals its topics, and each topic opens a focused, scrollable practice page.” |
| 0:28–0:55 | Answer one MCQ and submit/check it; show the explanation/source; collapse and reopen the answer. | “Study mode is untimed. The answer key is not shown in the question list. After I submit one answer, the app reveals correctness and the available explanation and source for that question.” |
| 0:55–1:08 | Bookmark a question; visit **সংরক্ষিত প্রশ্ন**. | “A learner can bookmark a question and find it later in their own saved-question collection, where it can be practised again.” |
| 1:08–1:28 | Open the timed quiz; show the ten-question start and timer UI. | “The separate timed mode offers a ten-question quiz with a display timer. The browser timer is only a guide; answer validation, deadline handling, and scoring are performed on the server.” |
| 1:28–1:43 | Show result/explanation or progress screen if a completed demo attempt is available; avoid fabricating an outcome. | “After submission, the learner can review their result and explanations. Progress summarizes completed attempts for the signed-in learner.” |
| 1:43–2:00 | Show the mock-mode notice, then close on the landing page. | “This public deployment currently uses clearly labelled mock OTP: it sends no SMS and creates no real subscription. The Applink adapter is implemented, but a successful live OTP test is still blocked by source-IP provisioning, so we do not claim that live integration has passed. PROSTUTI is ready to demonstrate its preparation flows while that external verification remains open.” |

## Recording checklist

- Keep the video at or below two minutes; use cuts only if they do not hide important behavior.
- Show only the deployed product and the explicit mock-mode notice; do not imply the mock is real OTP.
- Avoid claiming that every answer was independently checked against an official key. The content audit records the actual verification limits.
- Verify the final video link opens in a signed-out/private browser window before adding it to a submission form.
- If the demo flow fails, stop and fix/retest before recording rather than editing around an incorrect claim.
