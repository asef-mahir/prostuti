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
- [x] Run full browser smoke test: mock OTP → quiz start → submit → result

## Phase 2 — Progress
- [x] Persist completed attempts
- [x] Show quiz count and overall accuracy
- [x] Add new-user empty state
- [x] Test user-to-user data isolation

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
Phase 0, Phase 1 and Phase 2 are complete. Phase 2 includes a session-scoped progress API, aggregate accuracy, a new-user empty state, and a two-user isolation check. The mock login accepts local Bangladeshi `01...` numbers and normalizes them server-side. The quiz UI advances unanswered questions at 15 seconds and auto-submits at 2:30; server scoring and the 10-second grace remain authoritative. Next: Phase 3 requires confirmed Applink app approval, official OTP request/verify documentation, and usable credentials before any live adapter work. Keep mock OTP labelled and do not guess provider details.
