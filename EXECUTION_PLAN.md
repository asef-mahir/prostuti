# EXECUTION_PLAN.md

## Frozen architecture
Next.js App Router + JavaScript + Prisma + Supabase PostgreSQL + Vercel.
Use server route handlers and small service modules. Prisma is server-side only.

## Build sequence
0. Setup: inspect/create Next app, environment template, Git ignore, health route, landing, Prisma/Supabase connection test, mock OTP adapter.
1. Quiz loop: 20 verified BCS questions, start attempt, one-question UI, timer display, submit answers, server-side score, result.
2. Progress: authenticated per-user quiz count and overall accuracy; ownership test.
3. Real Applink OTP: only after official approval, credentials and docs are confirmed. Test real number; capture redacted evidence.
4. SMS stretch: only after core flow and real integration are stable; obtain consent; verify one real send.
5. Release: Vercel deploy, deployed end-to-end tests, demo, proposal, submission.

## Next product: BCS preparation platform (approved 14 December 2026)

Deliver sequentially; preserve the existing timed quiz as a separate mode.

0. Audit current schema, seed bank, auth boundaries, and quiz answer-reveal flow; agree on study-mode behavior and UX copy.
1. Define a syllabus-aligned subject/topic taxonomy; map reviewed questions; browse topics on the catalog page and open each topic on its own scrollable MCQ page. Learners select and submit one answer at a time; the server then reveals that question's correctness, explanation, and available source. No timer, aggregate score, or global answer reveal.
2. Add per-user saved questions, a separate **সংরক্ষিত প্রশ্ন** view, and practice from that set. Enforce signed-in ownership and uniqueness per user/question.
3. Maintain a syllabus-aligned coverage map and make the landing page describe only features and content that are currently available.
4. Expand the bank in team-reviewed batches; then complete device-width, ownership, empty-state, and answer-key release checks.

Content work can proceed alongside implementation after the taxonomy is agreed. Do not choose a volume target until the coverage map and review capacity are known. No admin CMS, personal notes, automatic mistake set, AI planner, streaks, or leaderboard in this first expansion.

The preliminary subject names and mark weights follow the BPSC BCS examination page: https://bpsc.gov.bd/pages/static-pages/691997b3933eb65569dde2bf. Existing question records remain in their current subject; topic-family labels are a browse grouping, not a database rewrite.

## API contract (suggested)
- GET /api/health
- POST /api/auth/otp/request
- POST /api/auth/otp/verify
- POST /api/auth/logout
- POST /api/quiz/start
- POST /api/quiz/[id]/submit
- GET /api/progress
- GET /api/questions/catalog (signed-in, active subscribers in AppLink mode)
- GET /api/questions?subject=...&topicGroup=...&limit=...&after=... (verified question preview; no answer keys)
- POST /api/questions/[id]/answer (one selected option; returns that question's answer/explanation after submission)
- GET /api/questions/saved (the signed-in user's saved, verified questions; no answer keys)
- POST /api/questions/saved (save one verified question for the signed-in user)
- DELETE /api/questions/saved/[questionId] (remove only the signed-in user's saved question)
- POST /api/integrations/applink/sms/send (stretch only)

## Data concepts
User: id, phoneE164, createdAt, lastLoginAt.
Question: id, examTrack, subject, topic, prompt, options, correctOptionIndex, explanation, sourceNote, verified.
QuizAttempt: id, userId, questionIds, answers, score, total, startedAt, submittedAt, status.
SavedQuestion: userId, questionId, savedAt; unique composite key on userId/questionId.

## Session minimum
After verified OTP, issue a signed session cookie with expiry. Cookie is HttpOnly, SameSite=Lax, Path=/ and Secure in production. Store signing secret only server-side. Validate cookie on every protected route. Logout clears cookie. If no server-side session table is used, document that signed-cookie sessions are not individually revocable before expiry.

## Timer/scoring
Server stores startedAt and computes deadline. Target 150 seconds for 10 questions. Add one explicit 10–15 second network grace period and document the chosen value. Validate owner, attempt status, question IDs, answer values and deadline. Score only from server-side answer key. Unanswered = incorrect. Reveal explanations after valid submission. Accuracy = aggregate correct / aggregate total questions × 100.

## Supabase + Prisma
Follow current Supabase guidance for pooled runtime and direct migration connections for the installed Prisma version. Keep DATABASE_URL/DIRECT_URL server-side. Never expose database/service-role credentials in NEXT_PUBLIC variables. Test connectivity and migration early; do not switch databases mid-sprint.

## Applink
Do not guess URLs, payload keys or response semantics. Check official docs and approved app credentials. Treat pending statuses as pending, not success. Keep mock and live adapter implementations behind the same interface. Mock mode must be labelled in UI/demo and does not satisfy the real integration requirement.
