# Prompts for OpenCode / Antigravity

## Start of session
Read `AGENTS.md`, `PROJECT_CONTEXT.md`, `EXECUTION_PLAN.md`, `TASK_BOARD.md`, and `DECISIONS.md`. Inspect files and Git status. Tell me the next incomplete task and your plan. Do not code until the plan is clear.

## Phase 0
Implement Phase 0 only. Use Next.js App Router + JavaScript + Prisma + Supabase PostgreSQL. Do not add TypeScript, Zod, UI frameworks or unapproved packages. Set up health route, landing, environment template, Git ignore, DB connection test and mock OTP adapter. Explain commands. Run checks and update TASK_BOARD.md.

## Quiz loop
Implement only Phase 1. First explain the data flow and API contract. Ensure quiz-start never returns answer keys. Store the attempt server-side. Score only on the server. Add tests/manual verification for tampered score, wrong user, invalid question IDs, expired attempt and duplicate submission. Update TASK_BOARD.md.

## Real Applink OTP
Before coding, inspect official Applink documentation and the approved app's actual configuration. Do not guess URLs or request fields. Show me the exact docs/contract you are implementing. Keep secrets in server-only environment variables. Test with an approved real number and report evidence without exposing OTPs or keys.

## End of session
Summarize changed files, commands/tests run and their exact results, remaining blockers, and the next smallest task. Update TASK_BOARD.md accurately.
