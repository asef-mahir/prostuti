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

## API contract (suggested)
- GET /api/health
- POST /api/auth/otp/request
- POST /api/auth/otp/verify
- POST /api/auth/logout
- POST /api/quiz/start
- POST /api/quiz/[id]/submit
- GET /api/progress
- POST /api/integrations/applink/sms/send (stretch only)

## Data concepts
User: id, phoneE164, createdAt, lastLoginAt.
Question: id, examTrack, subject, topic, prompt, options, correctOptionIndex, explanation, sourceNote, verified.
QuizAttempt: id, userId, questionIds, answers, score, total, startedAt, submittedAt, status.

## Session minimum
After verified OTP, issue a signed session cookie with expiry. Cookie is HttpOnly, SameSite=Lax, Path=/ and Secure in production. Store signing secret only server-side. Validate cookie on every protected route. Logout clears cookie. If no server-side session table is used, document that signed-cookie sessions are not individually revocable before expiry.

## Timer/scoring
Server stores startedAt and computes deadline. Target 150 seconds for 10 questions. Add one explicit 10–15 second network grace period and document the chosen value. Validate owner, attempt status, question IDs, answer values and deadline. Score only from server-side answer key. Unanswered = incorrect. Reveal explanations after valid submission. Accuracy = aggregate correct / aggregate total questions × 100.

## Supabase + Prisma
Follow current Supabase guidance for pooled runtime and direct migration connections for the installed Prisma version. Keep DATABASE_URL/DIRECT_URL server-side. Never expose database/service-role credentials in NEXT_PUBLIC variables. Test connectivity and migration early; do not switch databases mid-sprint.

## Applink
Do not guess URLs, payload keys or response semantics. Check official docs and approved app credentials. Treat pending statuses as pending, not success. Keep mock and live adapter implementations behind the same interface. Mock mode must be labelled in UI/demo and does not satisfy the real integration requirement.
