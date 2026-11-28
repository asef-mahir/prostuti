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
4. Run `npm run db:check` to test a temporary database write and read. The check deletes its temporary row in the same transaction.
5. Start the site with `npm run dev`, then open `http://localhost:3000`. Check `http://localhost:3000/api/health` for the health endpoint.

The mock OTP adapter is development-only, uses code `123456`, and does not send an SMS. It is not a real Applink integration.
