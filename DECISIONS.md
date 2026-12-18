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
- AppLink confirmed this provisioning accepts Banglalink numbers beginning `019` only. Enforce that prefix in the login UI, server-side OTP routes, live adapter, and subscription callback mapping; do not accept other operator prefixes, even in mock mode.
- Mock OTP is for development only and must be labelled.
- Keep one shared login experience across `AUTH_MODE=mock` and `AUTH_MODE=applink`, with mode-specific notices and consent: mock requires acknowledgement that it sends no SMS and makes no charge; live mode requires actual consent to the configured subscription price and terms. Mock acknowledgement is never sent as subscription consent.
- Preparation-platform expansion (approved 14 Dec 2026): keep timed quizzes separate from an untimed, scrollable, subject/topic study flow; reveal answer and explanation only after answer submission; use **বিষয়ভিত্তিক অনুশীলন**, **সংরক্ষিত প্রশ্ন**, and **বুকমার্ক করুন** as the working Bangla labels. Bookmarks are user-owned. Expand only with manually reviewed question content; defer notes, automatic mistake review, AI plans, and gamification.
- Milestone 1 question UX: selecting a topic opens a separate scrollable MCQ page. Learners submit/check one selected option at a time; only then may the server return that question's correct option, explanation, and source. The revealed answer can be collapsed per question; do not include answer keys in the initial question list or add a global reveal-all control. This study page has no timer or aggregate score.
- Production builds refuse mock OTP unless `ALLOW_MOCK_OTP_IN_PRODUCTION` is exactly `"true"`. The public Vercel demo sets it so the deployed site stays demoable while AppLink approval is pending; it can never enable mock mode while `AUTH_MODE=applink`. The UI label reads "মক OTP মোড" and states that no SMS is sent.
- For this JavaScript-only sprint, use Prisma 6.12.0 with `prisma-client-js`. Prisma 7's recommended generator emits TypeScript source; recheck compatibility and security before any major-version upgrade.
- Applink has no hosted sandbox. Local development uses the official `mock-applink.mjs` from the Applink skill; integration testing uses the real API in **Limited Production** with whitelisted numbers (non-whitelisted numbers get `E1343`). The mock lives outside this repo because its licence is proprietary.
- The live Applink adapter stays behind `AUTH_MODE=applink`; `AUTH_MODE=mock` remains the default. Live mode is not enabled until approval, credentials, the IP allowlist, and the OTP/subscription policy are confirmed.
- The Applink `referenceNo` is stored server-side in the `OtpChallenge` table, never returned to the browser. The browser only receives an opaque, HttpOnly challenge-id cookie scoped to `/api/auth/otp`. Challenges expire in 5 minutes, allow 5 failed attempts, and are rate-limited to 3 requests per 10 minutes per number.
- AppLink couples OTP to a paid subscription: verifying the OTP activates and charges the subscription. The portal's daily charging dropdown starts at **1.00 BDT**, so the team accepts 1 BDT/day. The price and frequency are disclosed before OTP, the consent checkbox starts unticked, and the disclosed terms are stored with the challenge.
- OTP verification is the web opt-in; do not send a second `subscription/send` request with `action: "1"` after it. In-app cancellation uses the server-side `subscription/send` API with `action: "0"`. Store and reuse the exact opaque `subscriberId` returned by OTP verify.
- Only `REGISTERED` or `TRIAL` may use the app. Both OTP verify and quiz start re-check the status; `REG_PENDING` returns 402 and does not create a session. A `TEMPORARY_BLOCKED` or `UNREGISTERED` user is blocked at quiz start even while their login cookie is valid.
- Subscription state is mirrored from the AppLink subscriber notification callback at `/api/applink/subscription/notify`. The callback compares the AppLink password in constant time and never logs or returns it. It fails closed: while `APPLINK_PASSWORD` is unset it returns 503 `E1603` rather than accepting unauthenticated writes. The callback is authoritative; the app does not poll `getSubscriberChargingInfo` per request.
- Vercel hosts the public deployment and the AppLink callback at `https://prostuti-alpha.vercel.app`. The deployment runs `AUTH_MODE=mock` because Vercel's egress IP is not on the AppLink allowlist; live OTP must originate from a whitelisted machine. Supabase is reached through the transaction pooler (`DATABASE_URL`) with `connection_limit=1` for serverless.
- The displayed price and frequency come from server-side `APPLINK_SUBSCRIPTION_PRICE_BDT` / `APPLINK_SUBSCRIPTION_FREQUENCY` and must match the portal exactly. Live mode fails closed when they are missing.
- PROSTUTI issues its own signed session after verification; the browser never receives Applink credentials, the `referenceNo`, or answer keys.
- Login-first demo entry (approved 17 Dec 2026): signed-out visitors to `/` redirect to `/login`; a valid session renders the practice home hub; the public marketing landing lives at `/about`. Successful OTP verification lands on the hub, never directly in a quiz. The hub labels mock versus AppLink mode and offers sign-out; quiz sign-in copy is mode-aware, and live OTP remains blocked until source-IP allowlisting is resolved.
- Temporary live-OTP verification path (18 Dec 2026): use a friend's AWS `ap-south-1` EC2 instance (`prostuti-egress-proxy`) with Elastic IP `16.4.125.82` and Squid bound to EC2 localhost `127.0.0.1:3128`, reached through an SSH tunnel from the demo laptop. Local live mode routes server-side AppLink `fetch` calls through that proxy using Node's built-in `NODE_USE_ENV_PROXY=1` (no app code or dependency change); EC2 SSH is restricted to `45.118.68.0/29`. Vercel stays on labelled mock mode. Live OTP is attempted only after AppLink confirms `16.4.125.82` is allowlisted and the user approves one controlled request/verify. Terminate the EC2 instance and release the Elastic IP when no longer needed.

## Decision process
If a new technical decision is necessary, explain the trade-off and ask the team. Record the approved decision here before changing architecture or dependencies.
