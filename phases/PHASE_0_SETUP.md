# PHASE 0 — Setup

## Goal
A running Next.js JavaScript app, a minimal landing page, health endpoint, proven Supabase/Prisma connection and mock OTP adapter.

## Tasks
1. Inspect current repo and Git status; preserve existing working files.
2. Confirm Next.js App Router project uses JavaScript.
3. Configure Prisma for Supabase PostgreSQL using current version-specific guidance.
4. Add server-only environment variables to `.env.example`; ignore `.env*` except `.env.example` as appropriate.
5. Add GET `/api/health`.
6. Add minimal landing page.
7. Add mock OTP adapter behind a stable interface shared with future live adapter.
8. Prove DB connectivity with a minimal safe test/migration.

## Acceptance
- Local dev server starts.
- Landing page loads.
- Health endpoint returns a non-secret healthy response.
- Prisma can connect and perform a test read/write.
- Mock OTP returns deterministic development-only outcomes and is clearly labelled.
- No secrets are committed.

Do not begin Phase 1 until these are demonstrated.
