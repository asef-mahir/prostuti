# DECISIONS.md

## Accepted decisions
- Stack: Next.js App Router + JavaScript + Prisma + Supabase PostgreSQL + Vercel.
- No stack switching during the hackathon.
- JavaScript only; no TypeScript in this sprint.
- No Zod by default; use small manual validators. Add only if team explicitly approves and it does not delay delivery.
- BCS only for the hackathon demo.
- 10 MCQs per attempt, target 15 seconds/question.
- Server quiz deadline: 150 seconds total plus a 10-second network grace; the browser countdown is display-only.
- Server quiz deadline: 150 seconds total plus a 10-second network grace; the browser countdown is display-only.
- Server-side scoring; no answer-key leakage before submission.
- Applink OTP is primary live integration; SMS is stretch.
- Mock OTP is for development only and must be labelled.
- For this JavaScript-only sprint, use Prisma 6.12.0 with `prisma-client-js`. Prisma 7's recommended generator emits TypeScript source; recheck compatibility and security before any major-version upgrade.

## Decision process
If a new technical decision is necessary, explain the trade-off and ask the team. Record the approved decision here before changing architecture or dependencies.
