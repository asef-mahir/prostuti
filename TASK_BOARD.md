# TASK_BOARD.md

Update this file after every coding session. Mark only work that is actually complete.

## Phase 0 — Setup
- [x] Inspect repo and Git status
- [x] Create/confirm Next.js App Router JavaScript project
- [x] Configure `.env.example` and `.gitignore`
- [x] Add `/api/health`
- [x] Add minimal landing page
- [x] Configure Prisma + Supabase PostgreSQL
- [x] Prove DB read/write and migration
- [x] Add mock Applink OTP adapter
- [x] Verify no secrets are tracked

## Phase 1 — Quiz loop
- [ ] Prepare 20 verified BCS questions
- [ ] Seed questions into database
- [ ] Implement authenticated quiz start without answer keys
- [ ] Build 10-question quiz UI and timer display
- [ ] Implement server-side submission validation and scoring
- [ ] Build result/explanation page
- [ ] Test score tampering and duplicate submission

## Phase 2 — Progress
- [ ] Persist completed attempts
- [ ] Show quiz count and overall accuracy
- [ ] Add new-user empty state
- [ ] Test user-to-user data isolation

## Phase 3 — Real Applink OTP
- [ ] Confirm SP/app approval and credentials
- [ ] Verify official OTP request/verify contract
- [ ] Implement live adapter
- [ ] Test real approved number
- [ ] Capture redacted evidence
- [ ] Ensure mock mode is visibly labelled

## Phase 4 — SMS stretch
- [ ] Confirm core app and real OTP are stable
- [ ] Confirm official SMS contract and consent
- [ ] Send and verify one real message
- [ ] Drop SMS if it threatens core reliability

## Phase 5 — Release
- [ ] Deploy to Vercel
- [ ] Test full flow on deployed URL
- [ ] Test mobile layout
- [ ] Record 2-minute English demo
- [ ] Finish 8-page English proposal PDF
- [ ] Verify public repo/video/deployed URL
- [ ] Submit before deadline

## Current blocker / next task
Phase 0 is complete: the Supabase migration applied and the temporary read/write check passed. Next: prepare 20 fact-checked BCS questions with verified answers, explanations, and sources for Phase 1. Do not mark questions verified until a human has checked them.
