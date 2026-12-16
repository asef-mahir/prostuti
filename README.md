# PROSTUTI Agent Context Pack v2

This pack is aligned with `PROSTUTI_Final_Hackathon_Blueprint_v2.docx`.

## Install
Copy the contents of this folder into the root of the PROSTUTI repository. Keep the `phases/` and `.agent/` folders.

## Start a coding session
1. Open the repository root in OpenCode or Antigravity.
2. Ask the agent to read `AGENTS.md`, `PROJECT_CONTEXT.md`, `EXECUTION_PLAN.md`, `TASK_BOARD.md`, and `DECISIONS.md`.
3. Ask it to inspect the repository and Git status.
4. Run only the next incomplete phase from `TASK_BOARD.md`.
5. Require tests/checks and an accurate task-board update.

## Source of truth
This pack supersedes any older context pack. The final stack is Next.js App Router + JavaScript + Prisma + Supabase PostgreSQL + Vercel. Do not mix it with Express, Firestore, Firebase, TypeScript or the previous stack recommendation.

## Run the Phase 0 app

Requirements: Node.js 20.12 or newer and npm.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and replace the database URL placeholders using the Supabase dashboard. Keep `.env` private; never paste its values into chat or commit it.
3. On a new/empty Supabase database, run `npm run db:migrate` to create the initial tables. Do not approve a reset prompt for a database that already contains data.
4. Run `npm run db:seed` to add the 20 team-verified Bangla BCS questions. It is safe to rerun; it updates the same stable question IDs.
5. Run `npm run db:check` to test a temporary database write and read. The check deletes its temporary row in the same transaction.
6. Start the site with `npm run dev`, then open `http://localhost:3000`. Signed-out visitors are redirected to `/login`; the public product overview is at `/about`. Check `http://localhost:3000/api/health` for the health endpoint.

The mock OTP adapter is development-only, uses code `123456`, and does not send an SMS. It is not a real Applink integration.
The login form accepts only a Banglalink number beginning with `019`: local `019XXXXXXXX` or international `+88019XXXXXXXX`. The server enforces this for both mock and live OTP; other operator prefixes are rejected. In live mode, successful OTP verification subscribes the user; signed-in users can manage cancellation from the Subscription page linked in the app header.

The current development login uses a signed, stateless HTTP-only cookie with a seven-day expiry. Logout clears the browser cookie, but individual sessions are not server-revocable before expiry.

## Phase 1 quiz API

- Open `/` (or `/login`) for the development-only mock OTP flow. Signed-out visitors are redirected to `/login`; it clearly states that no SMS is sent.
- Open `/quiz` to start a 10-question attempt. `POST /api/quiz/start` requires the signed session cookie and returns only question IDs, prompts, and options.
- `POST /api/quiz/[id]/submit` accepts `{ "answers": [{ "questionId": "...", "selectedOptionIndex": 0 }] }`. The server checks ownership, answer membership, duplicates, option indexes, and the 150-second deadline plus 10-second grace; unanswered questions count as incorrect. Client-supplied scores are ignored.
- The quiz page sends selected answers to the server, then navigates to the owner-protected result page. Correct answers and explanations are loaded only for a completed attempt belonging to the signed-in user.
- The UI shows a 15-second per-question target and a 2:30 total countdown. At the question target it advances with no answer selected; when total time reaches zero it submits the current answers. These client timers are display controls only; the server enforces the real deadline and grace period.
