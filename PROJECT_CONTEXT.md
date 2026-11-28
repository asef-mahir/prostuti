# PROJECT_CONTEXT.md

## Product
PROSTUTI (প্রস্তুতি) is a Bangladesh-focused competitive exam preparation platform. Long-term it may serve BCS, bank recruitment and government-job candidates across web, USSD and SMS.

## Hackathon target
For AppQuest 2.0, Team ADALINE builds and demonstrates BCS only. MVP:
- Landing page
- Phone entry + Applink OTP (mock adapter until real approval/credentials are usable)
- One 10-question MCQ practice mode, target 15 seconds/question
- Server-side scoring
- Result with explanations
- Basic progress: completed quiz count and overall accuracy
- One genuine Applink API required; OTP is primary. SMS is stretch only after core stability.

## Frozen stack
- Next.js App Router
- JavaScript (not TypeScript)
- Prisma ORM
- Supabase PostgreSQL
- Vercel
- Manual, explicit server-side validation by default; Zod is not included unless team explicitly approves it.
- Applink OTP called only from server-side route handlers via an adapter.

## Architecture
Browser → Next.js route handler → service module → Prisma/Supabase or Applink adapter → response.
No privileged credentials in browser code. Browser never determines score or sees answer keys before submission.

## Explicitly out of scope
AI tutor/planner/adaptive generation, full subscriptions, CaaS, USSD, bank/government tracks, mastery notebook, badges, leaderboard, admin workflow, institutional dashboards.

## Team constraints
Team has 1–2 developers, beginner-level frontend/backend/database confidence, multiple AI coding tools, and reports prior successful use of Next.js + Prisma + Supabase/PostgreSQL. Optimize for reuse of known patterns, small steps and clear explanations.

## Deadline
30 November 2026, 11:59 PM Bangladesh time. Freeze new feature work on 30 November.
