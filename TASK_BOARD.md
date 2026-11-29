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
- [x] Verify official OTP request/verify contract (official Applink skill + local mock server)
- [x] Implement live adapter behind `AUTH_MODE=applink` (tested against the official mock only)
- [x] Restrict OTP numbers to AppLink-confirmed Banglalink `019` prefix (client, server, adapter, callback mapping)
- [x] Add authenticated in-app unsubscribe through Subscription Send `action: "0"`; persist the AppLink `subscriberId` from OTP verify
- [x] Gate sign-in on an active subscription (`REGISTERED` / `TRIAL` only)
- [x] Disclose the price and require explicit consent before OTP
- [x] Add the AppLink subscriber notification callback
- [x] Deploy to Vercel (https://prostuti-alpha.vercel.app, `AUTH_MODE=mock`)
- [ ] Paste `https://prostuti-alpha.vercel.app/api/applink/subscription/notify` in the portal
- [ ] Verify notification URL and OTP-based subscription toggle in the submitted portal configuration
- [x] Submit app for approval (user reports submitted; awaiting AppLink decision)
- [ ] Test real approved number (blocked: approval and IP allowlist)
- [ ] Capture redacted evidence
- [x] Ensure mock mode is visibly labelled

## Phase 4 — SMS stretch
- [ ] Confirm core app and real OTP are stable
- [ ] Confirm official SMS contract and consent
- [ ] Send and verify one real message
- [ ] Drop SMS if it threatens core reliability

## Phase 5 — Release
- [x] Deploy to Vercel (https://prostuti-alpha.vercel.app)
- [x] Test full flow on deployed URL (mock sign-in, quiz start, progress)
- [x] Test mobile layout at 320px and ~375px CSS viewport widths
- [ ] Record 2-minute English demo
- [ ] Finish 8-page English proposal PDF
- [ ] Verify public repo/video/deployed URL
- [ ] Submit before deadline

## Current blocker / next task
Phase 0, Phase 1 and Phase 2 are complete. Phase 2 includes a session-scoped progress API, aggregate accuracy, a new-user empty state, and a two-user isolation check. AppLink has confirmed that this provisioning accepts Banglalink numbers beginning `019` only; the UI and server now reject other operator prefixes, and normalize local `019XXXXXXXX` / international `+88019XXXXXXXX` forms. The quiz UI advances unanswered questions at 15 seconds and auto-submits at 2:30; server scoring and the 10-second grace remain authoritative.

Phase 3 progress: the official OTP request/verify contract is verified, and a live adapter exists behind `AUTH_MODE=applink`. It was tested end to end against AppLink's official local mock server (request, verify, failure path, and the full browser route flow with a server-held `referenceNo`). No real AppLink call has been made, so the real-number test and evidence remain unchecked. `AUTH_MODE=mock` stays the default and is labelled in the UI.

AppLink couples OTP to a paid subscription: a successful verify activates the subscription and charges it. The portal's daily charging dropdown starts at 1.00 BDT, so the product decision is to accept 1 BDT/day with the price disclosed before OTP. The login page now shows the price and requires an unticked consent checkbox; the disclosed terms are stored with the challenge. OTP verify is the opt-in, so the app does not send a duplicate register (`action: "1"`) call. Signed-in users reach a dedicated Subscription page from the quiz/progress/result headers; it offers cancellation through `subscription/send` with `action: "0"`, uses the exact AppLink `subscriberId` persisted from verify, and confirms `UNREGISTERED` before reporting success. Mock mode clearly says no real subscription exists and offers no fake cancel action. Sign-in and quiz start both accept only `REGISTERED` or `TRIAL`; `REG_PENDING` returns 402. Subscription state is mirrored from the new `/api/applink/subscription/notify` callback, which verifies the API password in constant time and never logs it. The cancellation request is covered by a local contract stub; no live AppLink call has been made.

Phase 3 deployment: the app is live at **https://prostuti-alpha.vercel.app** on Vercel Hobby, built from the GitHub repo, with `AUTH_MODE=mock` and `ALLOW_MOCK_OTP_IN_PRODUCTION=true`. Mock sign-in is labelled "মক OTP মোড" and shows the fixed `123456` code, so the public demo is usable while approval is pending. Production builds otherwise refuse mock OTP. Verified on the deployment: `/api/health` 200, mock request 200 with the code, verify 200, quiz start 201 with 10 questions and no answer keys, progress 200, wrong code 401, and the callback returns 503 `E1603` until `APPLINK_PASSWORD` exists.

Mobile layout audit: checked landing, login (phone and code states), quiz start and progress at 320px and approximately 375px CSS viewport widths; checked an active quiz at approximately 375px and a completed result at 320px. No horizontal overflow was found. Main buttons were at least 46px tall; expanded small brand/back/change-number links to a 44px minimum tap height. Result review is vertically long by design and scrolls normally.

Phase 3 blockers, all external:
- SP/app approval and credentials are pending.
- There is no hosted AppLink sandbox. Local development uses the official mock; integration testing needs the real API in **Limited Production** with whitelisted numbers. A non-whitelisted number returns `E1343`, which also limits real charges to the team's own test numbers.
- AppLink requires a static egress IP from the machine making API calls. The ISP IP observed through ipify changes and is not confirmed static. Vercel Hobby egress is also not static; Vercel Static IPs are a Pro add-on at $100/month per project plus private data transfer. An ISP IP only helps when the backend call actually originates from that ISP connection; it does not allowlist Vercel.

The AppLink application has been submitted and is awaiting a decision. The exact notification URL and OTP toggle in the submitted portal configuration have not been independently verified. The 019-only validation is complete. Before live OTP can run, choose an approved static-egress path; do not put AppLink credentials in the browser or add an unapproved proxy backend. The app's mock/public demo remains available while credentials and an IP solution are pending.
