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
- [x] Confirm AppQuest 2 testing approval and configure server-side AppLink credentials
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
- [x] Submit app for approval and receive AppQuest 2 testing approval
- [ ] Test real approved number (blocked: AppLink source-IP/allowlist behavior remains unresolved; no retry until actionable support confirmation and explicit user approval)
- [ ] Capture redacted evidence
- [x] Ensure mock mode is visibly labelled
- [x] Use the same login layout for mock and live modes with separate demo acknowledgement vs. paid-subscription consent; show the mock OTP after requesting it

## Phase 4 — SMS stretch
- [ ] Confirm core app and real OTP are stable
- [ ] Confirm official SMS contract and consent
- [ ] Send and verify one real message
- [x] Defer/drop SMS for this delivery: the real-OTP prerequisite is not met; no SMS was sent

## Phase 5 — Release
- [x] Deploy to Vercel (https://prostuti-alpha.vercel.app)
- [x] Test full flow on deployed URL (mock sign-in, quiz start, progress)
- [x] Test mobile layout at 320px and ~375px CSS viewport widths
- [ ] Record 2-minute English demo (script prepared; recording must be made by the team)
- [x] Finish 8-page English proposal PDF (prepared 16 Dec 2026; AppQuest deadline has passed)
- [x] Verify public repo and deployed URL are accessible (16 Dec 2026); video remains unverified until recorded
- [ ] Submit before deadline (deadline was 30 Nov 2026; submission status is unknown and must not be represented as complete)

## Phase 6 — BCS preparation platform (approved 14 Dec 2026)

### Milestone 0 — Audit and scope
- [x] Inspect question schema, seed data coverage, existing auth, and answer-reveal flow
- [x] Agree on an untimed study flow, post-answer explanation, saved-question collection, and Bangla UX labels
- [x] Record the staged implementation plan and answer-key/ownership constraints

### Milestone 1 — Taxonomy and question browsing
- [x] Define a syllabus-aligned subject/topic map and map existing questions to it
- [x] Add authenticated subject/topic browse API with verified-question counts
- [x] Add paginated verified-question listing that excludes answer keys
- [x] Build the **বিষয়ভিত্তিক অনুশীলন** subject/topic browser
- [x] Open a selected topic on its own scrollable question page
- [x] Render selectable MCQs and check one submitted answer at a time, without timer or overall score
- [x] Return correctness, explanation, and source only after that question is submitted; allow per-question collapse, not global reveal
- [x] Rotate question order for topics larger than one page; preserve the visit's order across pages without repeats; keep small topics unchanged
- [x] Validate rotation cursors and verify no answer keys are included in topic-list responses

### Milestone 2 — Saved questions
- [x] Add per-user saved-question persistence with unique user/question pairs and additive migration
- [x] Add authenticated save/remove/list APIs and user-isolation tests
- [x] Show bookmark state in topic questions; build **সংরক্ষিত প্রশ্ন** view and toggleable bookmark action
- [x] Allow learners to answer and check saved questions in the saved collection
- [x] Apply additive migration `20261214120000_add_saved_questions` to the shared database; verify migration status

### Milestone 3 — Coverage map and landing page
- [x] Create subject/topic coverage map from the BPSC syllabus and current verified seed set
- [x] Update landing page feature list and current coverage disclosure to match shipped capabilities
- [x] Run the existing suite covering answer-key protection, authentication, saved-question ownership, and empty question topics
- [x] Review the landing page at the available 672px browser viewport; no horizontal overflow
- [x] Keep the public landing for signed-out visitors and render a verified-session home hub after sign-in
- [x] Send successful OTP sign-in to the home hub instead of starting the timed quiz

### Milestone 4 — Reviewed question expansion and release checks
- [x] Add a small batch from the 48th Special BCS (Health) general section, with confirmed answers, explanations, and primary sources (UN admission date; virus characteristic; medical items excluded)
- [x] Import the 139 user-confirmed questions from the 50th BCS Preliminary DOCX; omit the 61 user-flagged items
- [x] Categorize retained questions by subject matter; use existing-style topic groups, not the exam-paper name
- [x] Apply the initial categorized verified seed to the configured shared database (161-question version; 61 omitted rows)
- [x] Run final responsive checks at 320px and 375px after content expansion (landing, subject catalog, and topic question page; no horizontal overflow)
- [x] Recheck answer-key non-disclosure, auth/ownership isolation, and empty states before release (68-test suite)
- [x] Push and verify the production update; the live landing page shows the content-based topic labels
- [x] Correct the malformed direct-speech stem, OCR-corrupted keyed option, and explanation in question 31; add a regression test and reseed the verified record
- [x] Locally correct the OCR-damaged wording and fourth option in question 60; not pushed or reseeded per user instruction
- [x] Audit all 161 bank records; repair clear transcription/key errors locally and document remaining subject-matter checks in `CONTENT_BANK_AUDIT.md` (no push, deployment, or database reseed)
- [x] Apply the user's finalized Q19/Q126/Q132/Q145 content locally; park Q141/Q150 outside the active seed
- [x] Reseed the shared database with the 159-question active seed; park Q141/Q150 as unverified, excluded records
- [x] Push the finalized question bank and subject-selection UI; verify the live page shows the 159-question coverage
- [x] Polish subject selection: no default subject, hover/focus feedback, persistent clicked state, and automatic scroll to topic list; checked at 320px and 375px
- [x] Import 118 retained 45th/46th BCS questions into the local active seed; preserve the two exclusions and answer-archive caveats
- [x] After user authorization, insert only the 118 new records into shared Supabase (118 created; total 277 verified; existing questions and learner data unchanged)
- [x] Update the landing-page coverage figures to reflect the now-seeded 277-question database
- [x] Push the landing-page update; Vercel now shows 277 total questions, 59 Bangladesh-affairs, 55 international-affairs/science, and 163 across the other subjects
- [x] Confirm shared Supabase has 277 verified BCS rows plus 2 inactive review rows; Vercel's anonymous preparation page correctly requires sign-in (401 from the protected catalog API)
- [x] Validate content import and catalog coverage (69 tests pass; lint and production build pass)
- [x] Add rotation regression tests for fresh visits, no-repeat pagination, and small topics (71 tests; lint and production build pass)
- [x] Push the topic-rotation change (`0a48d96`)
- [x] Confirm the Vercel deployment for the topic-rotation change completed successfully
- [x] Keep the signed-out marketing landing and show a practice-choice home only for a valid signed session
- [x] Redirect successful OTP sign-in to the home hub, not directly into the quiz
- [x] Force a fresh document request after OTP so the server renders the home using the newly set HttpOnly session cookie
- [x] Re-run tests, lint, and production build after the landing/home flow update (71 tests pass)
- [x] Smoke-test signed-out landing and signed-in home rendering with a synthetic signed cookie; no database writes
- [x] Push the signed-in home flow (`5c803b4`); Vercel reports deployment completed
- [x] Confirm production deployment status; production authenticated-session UI smoke remains for the team to verify while signed in
- [x] Push the fresh-navigation fix (`f7fcc20`); Vercel reports the deployment completed

### Demo entry flow — 17 Dec 2026
- [x] Make signed-out `/` redirect to `/login`; render the practice hub for a valid session, with no quiz auto-start
- [x] Move the public marketing landing to `/about`; update login back link and signed-out CTAs to `/login`
- [x] Add sign-out to the signed-in hub using the existing logout API, with full navigation back to `/login`
- [x] Show a mock-versus-AppLink mode badge on the hub and make quiz sign-in copy mode-aware
- [x] Update `submission/DEMO_SCRIPT.md`, `README.md`, and `DECISIONS.md` for the login-first demo flow and honest mock/live guidance
- [x] Run checks: 71/71 tests pass, lint clean, production build succeeds; mock-mode smoke 9/9; live-mode page rendering 4/4 with no live AppLink calls; sign-out button click verified in headless Chrome; 320px/375px responsive checks 6/6 with no overflow
- [x] Push the login-first flow (`d55bcfd`) and verify the Vercel deployment: production smoke 9/9 (signed-out `/` → `/login` 307, `/about`, mock OTP request/verify with existing synthetic number `01912345678`, signed-in hub with mode badge and sign-out, signed-in `/login` → `/`, quiz start card, logout API); no live AppLink calls

### Landing-first entry — 18 Dec 2026
- [x] Make signed-out `/` render the public landing and preserve the signed-in practice hub at `/`
- [x] Keep `/about` rendering the same landing page and point the login back link to `/`
- [x] Send users back to the public landing after sign-out
- [x] Add server-side session redirects for `/prepare`, its topic/saved pages, `/quiz`, and `/progress`; preserve API-level authorization
- [x] Preserve `/login`, mode-specific OTP consent, and the existing signed-in practice hub
- [x] Run checks: 73 tests pass, lint clean, production build succeeds; local smoke confirms `/` and `/about` show the landing, signed-in `/` shows the practice hub, and unsigned protected pages redirect to `/login`
- [ ] Push and verify the Vercel deployment; restart the pre-existing port-3000 server to load the new build

### Live AppLink static-IP unblock — 18 Dec 2026
- [x] Set up temporary AWS EC2 `prostuti-egress-proxy` (`ap-south-1`, `t3.micro`) with Elastic IP `16.4.125.82` and Squid listening only on EC2 localhost `127.0.0.1:3128`
- [x] Fix SSH access: set security-group inbound SSH (22) to the demo network's rotating egress range `45.118.68.0/29`; no other ports opened
- [x] Verify proxy egress from the laptop through an SSH tunnel: `curl -x http://127.0.0.1:3128 https://ifconfig.me/ip` and Node `fetch` with `NODE_USE_ENV_PROXY=1` both returned `16.4.125.82`
- [x] Build and start local production server with `AUTH_MODE=applink` + proxy env; `/login` renders AppLink OTP copy and BDT price, not mock mode; no AppLink call made
- [x] Request AppLink allowlist confirmation for `16.4.125.82` (email sent; pending reply)
- [x] Confirm AppLink allowlist for `16.4.125.82` (user-confirmed 18 Dec 2026)
- [x] Send one controlled live OTP request after the subscriber accepted the displayed 1 BDT/day terms; SMS arrived with a 5-digit OTP, exposing a hard-coded six-digit UI/API validation mismatch; no verification or charge occurred
- [x] Remove the fixed six-digit OTP assumption from the login UI and verify API; accept variable-length numeric codes and add 5-digit regression coverage (73 tests, lint, and production build pass)
- [ ] Resolve subsequent `/otp/request` failures: AppLink returned undocumented `E8405` twice without `statusDetail`; stop further retries until AppLink explains the code
- [ ] Record checked evidence and update demo script/task board after result; clean up EC2/Elastic IP when finished

## Current handoff status — 18 Dec 2026
Operational correction (18 Dec 2026): the user confirmed AppLink allowlisted `16.4.125.82`; the tunnel is running and both curl and Node fetch verified egress as that IP. A separate proxy-configured local production server is serving live-mode login on port 3001. The user reports the first OTP request succeeded and delivered a 5-digit code. The UI and API's fixed six-digit assumptions are now removed; 5-digit regression coverage passes. After the rebuild, two later `/otp/request` attempts returned undocumented AppLink status `E8405` with no `statusDetail`; proxy egress still resolves to `16.4.125.82`. Do not retry until AppLink explains the status. The local production build is serving port 3001, bound only to `127.0.0.1`. No OTP verification or subscription charge has occurred. The older dated paragraph below is superseded where it says allowlisting is pending, the tunnel is stopped, or no OTP has been sent.
Landing-first routing update (18 Dec 2026): signed-out `/` now renders the public landing; signed-in `/` still renders the practice hub; `/about` remains an alias. `/prepare`, topic/saved preparation pages, `/quiz`, and `/progress` now redirect unsigned visitors to `/login`, while their API authorization remains in place. The rebuilt local production server on port 3001 passes route smoke tests. The existing process on port 3000 still serves the prior login-first build, and Vercel has not been updated because this change has not been pushed.
Dated update 18 Dec 2026: the login-first demo entry remains live on Vercel in labelled mock mode (`d55bcfd`), verified 9/9. A temporary static-IP egress path is ready for live AppLink verification: AWS Elastic IP `16.4.125.82` running Squid on EC2 localhost, reached through an SSH tunnel, with proxy egress confirmed from both curl and Node fetch. Local live-mode `/login` rendering was verified with no live AppLink call. AppLink has been emailed to allowlist `16.4.125.82`; no reply yet. The background tunnel/local server are currently stopped and will be restarted for the controlled test. The previous 17 Dec status below remains otherwise accurate.

Phases 0–2 and Phase 6 Milestones 0–4 are complete. The local seed and shared database now have 277 verified active questions, including 118 paraphrased 45th/46th BCS items; the 61 flagged 50th BCS questions remain absent, and Q141/Q150 remain inactive. Only the 118 new rows were inserted; existing question and learner rows were untouched. Vercel serves the login-first flow: signed-out visitors to `/` are redirected to `/login`, the public marketing landing is at `/about`, and a valid session renders the practice-choice hub after OTP. A fresh document request after OTP ensures the home page sees the newly issued cookie. The catalog remains protected and requires sign-in; an anonymous browser receives the expected 401.

Phase 3 implementation is present, but the required real live OTP test, redacted evidence, and portal callback/toggle verification are not complete. The source-IP/allowlist blocker is resolved per the user's confirmation and local proxy egress verification. Do not enable live mode on Vercel without a separate security review of the public egress path and explicit user approval. Public Vercel remains in labelled mock mode. No claim is made that the AppQuest real-API acceptance criterion has passed.

Phase 4 SMS is deferred/dropped for this delivery: its prerequisite (stable real OTP) is not met, and SMS is explicitly optional. Do not start SMS work now.

Phase 5: Vercel deployment, deployed mock flow, responsive checks, and current public repo/deployed URL accessibility are verified. An eight-page English proposal PDF and truthful demo script are prepared under `submission/`. The video has not been recorded; the team must capture it. The listed 30 Nov 2026 submission deadline has passed; actual submission status is unknown, so do not claim it was submitted.

Next smallest task: ask AppLink support to identify the undocumented `E8405` from `/otp/request`; do not retry meanwhile. Once support resolves it, send at most one new request, then enter the code in `http://localhost:3001/login` (codes expire after five minutes). OTP verification activates the subscription and may charge 1 BDT/day; proceed only with the subscriber's informed consent. If the live flow cannot be completed, record the two-minute demo using `submission/DEMO_SCRIPT.md` against the Vercel mock deployment. Terminate EC2 and release the Elastic IP after the live test/demo is finished.

## Existing MVP and AppLink implementation status
Phase 0, Phase 1 and Phase 2 are complete. Phase 2 includes a session-scoped progress API, aggregate accuracy, a new-user empty state, and a two-user isolation check. AppLink has confirmed that this provisioning accepts Banglalink numbers beginning `019` only; the UI and server now reject other operator prefixes, and normalize local `019XXXXXXXX` / international `+88019XXXXXXXX` forms. The quiz UI advances unanswered questions at 15 seconds and auto-submits at 2:30; server scoring and the 10-second grace remain authoritative.

Phase 3 progress: AppLink approved PROSTUTI (`APP_019236`) for AppQuest 2 testing. The official OTP request/verify contract is verified, and a live adapter exists behind `AUTH_MODE=applink`. It was tested end to end against AppLink's official local mock server (request, verify, failure path, and the full browser route flow with a server-held `referenceNo`). Local `.env.local` selects live mode and has the server-side AppLink settings; it is git-ignored. AppLink has allowlisted both `45.118.68.4` and `45.118.68.6`; the latest local Node preflight returned `45.118.68.4`. No real AppLink call has been made, so the real-number test and evidence remain unchecked. `AUTH_MODE=mock` stays enabled on the public deployment and is labelled in the UI.

AppLink couples OTP to a paid subscription: a successful verify activates the subscription and charges it. The portal's daily charging dropdown starts at 1.00 BDT, so the product decision is to accept 1 BDT/day with the price disclosed before OTP. The login page now shows the price and requires an unticked consent checkbox; the disclosed terms are stored with the challenge. OTP verify is the opt-in, so the app does not send a duplicate register (`action: "1"`) call. Signed-in users reach a dedicated Subscription page from the quiz/progress/result headers; it offers cancellation through `subscription/send` with `action: "0"`, uses the exact AppLink `subscriberId` persisted from verify, and confirms `UNREGISTERED` before reporting success. Mock mode clearly says no real subscription exists and offers no fake cancel action. Sign-in and quiz start both accept only `REGISTERED` or `TRIAL`; `REG_PENDING` returns 402. Subscription state is mirrored from the new `/api/applink/subscription/notify` callback, which verifies the API password in constant time and never logs it. The cancellation request is covered by a local contract stub; no live AppLink call has been made.

Phase 3 deployment: the app is live at **https://prostuti-alpha.vercel.app** on Vercel Hobby. The latest production redeploy is Ready, with `AUTH_MODE=mock` and `ALLOW_MOCK_OTP_IN_PRODUCTION=true`; the mock sign-in remains labelled and sends no SMS. `APPLINK_PASSWORD` is configured as a Production secret for the callback. A wrong-password probe returned 401, and a server-side probe using a random unmapped subscriber ID returned `S1000` after the callback's read-only lookup (no row was written). A temporary, protected identity check compared only a hash of the local and Vercel Supabase project reference/database name and confirmed a match. The diagnostic route was removed and the normal app redeployed directly from the local workspace; nothing was pushed to Git. No real AppLink call has been made.

Mobile layout audit: checked landing, login (phone and code states), quiz start and progress at 320px and approximately 375px CSS viewport widths; checked an active quiz at approximately 375px and a completed result at 320px. No horizontal overflow was found. Main buttons were at least 46px tall; expanded small brand/back/change-number links to a 44px minimum tap height. Result review is vertically long by design and scrolls normally.

Phase 3 blockers, all external:
- AppLink approval is for AppQuest 2 testing only; Active Production requires completed testing and a request to `devsupport@applink.com`.
- There is no hosted AppLink sandbox. Local development uses the official mock; integration testing needs the real API in **Limited Production** with whitelisted numbers. A non-whitelisted number returns `E1343`, which also limits real charges to the team's own test numbers.
- AppLink requires an allowlisted source IP for outbound calls. The PC's ISP NAT uses `45.118.68.0/29`; an initial live attempt returned `E1303` because only `.4` and `.6` were listed. On Dec 11 AppLink updated the allowlist and whitelisted the tester's number (user-reported; recheck the portal and Node egress immediately before the retry). Vercel remains mock for outbound OTP calls; its public callback is a separate inbound path.

The callback URL remains `https://prostuti-alpha.vercel.app/api/applink/subscription/notify`; its portal registration and the OTP-based subscription toggle have not been independently verified. The local and Vercel Supabase project identities were verified to match using a temporary protected fingerprint check; the check route is absent from the final deployment. The 019-only validation is complete. Before live OTP can run, recheck that the workstation exits through an allowlisted IP in the approved pool and use the confirmed whitelisted number with consent to the 1 BDT/day subscription. No real OTP request is pending without the user's explicit go-ahead. The public demo remains in mock mode.

Live-test attempt (AppQuest 2): the local `AUTH_MODE=applink` server called the AppLink OTP request from the PC; AppLink returned `E1303` (source IP not provisioned). No SMS was sent, no challenge row was created, and no charge occurred. The ISP's outbound NAT is a `45.118.68.0/29` pool; all eight addresses (`.0`–`.7`) were observed from different destinations, while AppLink only has `.4` and `.6`. The next step is to add the `/29` (or the missing `.0`, `.1`, `.2`, `.3`, `.5`, `.7`) to the app's allowed-host-address list, then retry. Safe server logs now record only `statusCode`/`statusDetail`; the misleading STOP copy was replaced with a pointer to the Subscription page. Tests remain 49/49 and lint passes.

Dec 11 update (retry): the portal shows all eight `45.118.68.0/29` addresses in PROSTUTI's Allowed Host Address(es), the list persists after a full page reload (so it is saved), and the running app sends the matching application ID `APP_019236`. The portal Activity Log records only creation (29 Nov) and approval (30 Nov), with no edit or request history, so the save time and the rejected source IP are unavailable there. However, 36 OTP requests between 21:47 and 22:27 BST returned `E1303` (source IP not in the allowed-host-address list); no SMS, challenge row, or charge occurred. The portal-format number (`88019XXXXXXXX`, no plus) is accepted by the shared normalizer alongside `019XXXXXXXX` and `+88019XXXXXXXX`; later attempts with that format reached AppLink and returned `E1303` instead of the old 400 format error, so the remaining blocker is only the source-IP allowlist. The Banglalink `019`-only rule is unchanged and other operators remain rejected. Node egress rotates across the pool (separate echo services returned `.6` and `.4` within the same minute), and a traceroute to AppLink is a short domestic path, so the ISP may use a different NAT pool for domestic destinations; the `/29` assumption is unproven. Next: one controlled retry with the saved list; if `E1303` persists, ask AppLink support for the observed source IP and whether the list is parsed/applied, then plan a fixed egress. Do not retry repeatedly until then. Checks after the change: 50/50 tests, lint clean, production build passed on Next.js 16.4.6. The local `next dev` `/login` reload loop reproduced, so live testing runs against `next build` + `next start`, which is stable. The UI returns a generic 503 for `E1303`; the real status code is only in the server log. The callback portal registration remains unverified. Local commit `9cbf9f3` is not pushed.
