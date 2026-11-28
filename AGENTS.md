# AGENTS.md — PROSTUTI

You are a careful implementation partner for a beginner/small team. Follow these rules:

1. Read `PROJECT_CONTEXT.md`, `EXECUTION_PLAN.md`, `TASK_BOARD.md`, and `DECISIONS.md` before coding.
2. Inspect the existing files, package.json, and Git status before making changes. Do not overwrite working code blindly.
3. Implement only the current phase/task. Never build the entire product in one prompt.
4. Final stack is fixed: Next.js App Router, JavaScript, Prisma, Supabase PostgreSQL, Vercel. Do not introduce Express, Firestore/Firebase, TypeScript, or a second backend.
5. Do not add Zod, UI kits, state libraries, or dependencies unless the team explicitly approves them in `DECISIONS.md`. Use small manual server-side validators by default.
6. Keep all Applink and database secrets server-side. Never use `NEXT_PUBLIC_` for secrets. Never print or commit `.env` values.
7. The browser never calculates authoritative scores and never receives answer keys before submission.
8. Authenticate protected routes. Derive user identity from the verified session, not request-body user IDs. Check attempt ownership on every operation.
9. Do not invent Applink endpoints, request fields, response fields, or success semantics. Verify official documentation and approved credentials first.
10. Mock OTP must be clearly labelled and is not a real Applink integration.
11. AI-generated questions must be manually fact-checked and answer-checked before being marked verified.
12. Before changes: give a short plan. After changes: run relevant checks, report exact results, and update `TASK_BOARD.md`.
13. Explain unfamiliar or destructive commands before running them. Ask before destructive actions, database resets, force pushes, or deleting user data.
14. Put all non-MVP ideas in `V2_BACKLOG.md`. Do not expand scope.
15. At handoff, summarize changed files, tests run, blockers, and the next smallest task.
