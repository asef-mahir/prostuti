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
- [x] Prepare 20 verified BCS questions (supplied and confirmed by the team)
- [x] Seed questions into database
- [x] Implement authenticated quiz start without answer keys
- [x] Build 10-question quiz UI and timer display
- [x] Implement server-side submission validation and scoring
- [x] Build result/explanation page
- [x] Test score tampering and duplicate submission
- [ ] Run full browser smoke test: mock OTP → quiz start → submit → result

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
Phase 0 is complete. Phase 1 has 20 team-verified Bangla BCS questions seeded in PostgreSQL from `data/BCS_Bangladesh_Affairs_Bangla_Verified_Draft.md`; its title says 21, but it contains 20 numbered questions, matching the MVP requirement. Mock OTP, signed sessions, authenticated quiz start, the one-question UI/timer, server-side submission/scoring, and the owner-protected result view are implemented. Automated tests cover tampered client scores, ownership, duplicate/concurrent submissions, invalid answers and late attempts. Next: run a full browser smoke test from mock sign-in through result display.
