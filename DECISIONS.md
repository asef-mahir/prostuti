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
- Applink has no hosted sandbox. Local development uses the official `mock-applink.mjs` from the Applink skill; integration testing uses the real API in **Limited Production** with whitelisted numbers (non-whitelisted numbers get `E1343`). The mock lives outside this repo because its licence is proprietary.
- The live Applink adapter stays behind `AUTH_MODE=applink`; `AUTH_MODE=mock` remains the default. Live mode is not enabled until approval, credentials, the IP allowlist, and the OTP/subscription policy are confirmed.
- The Applink `referenceNo` is stored server-side in the `OtpChallenge` table, never returned to the browser. The browser only receives an opaque, HttpOnly challenge-id cookie scoped to `/api/auth/otp`. Challenges expire in 5 minutes, allow 5 failed attempts, and are rate-limited to 3 requests per 10 minutes per number.
- OTP verify is treated as proof of phone ownership only. PROSTUTI issues its own signed session afterwards; the browser never receives Applink credentials or answer keys.

## Decision process
If a new technical decision is necessary, explain the trade-off and ask the team. Record the approved decision here before changing architecture or dependencies.
