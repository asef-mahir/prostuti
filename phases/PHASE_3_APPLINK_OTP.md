# PHASE 3 — Real Applink OTP

Do not start until SP/app approval and credentials are confirmed.

1. Read the current official Applink OTP documentation and app-specific configuration.
2. Confirm exact request/verify endpoints, fields, authentication headers, response codes and error/pending behavior.
3. Implement in `lib/applink/` only; route handlers call the adapter.
4. Keep all credentials server-only.
5. Test using an approved real number.
6. Retain redacted evidence; never log OTP, tokens or keys.
7. Keep AUTH_MODE=mock as a development fallback and label it visibly.

Never guess undocumented API details. Mock OTP does not count as real integration.

## Status

Steps 1, 2, 3, 4 and 7 are done. Steps 5 and 6 are blocked on AppLink approval.

### What is implemented

| File | Purpose |
| --- | --- |
| `lib/applink/client.js` | Server-only POST helper. Injects credentials, 15-second timeout, branches on `statusCode` (AppLink returns HTTP 200 for failures). |
| `lib/applink/live.js` | `requestOtp` / `verifyOtp` adapter. Converts `+8801...` to the published `tel:8801...` form. |
| `lib/applink/index.js` | Selects the adapter from `AUTH_MODE`. Default is `mock`. |
| `lib/applink/challenges.js` | `OtpChallenge` store: server-held `referenceNo`, 5-minute TTL, 5 attempts, 3 requests per 10 minutes. |
| `lib/auth/otp-cookie.js` | HttpOnly challenge-id cookie, `Path=/api/auth/otp`, `Max-Age=300`. |
| `app/api/auth/otp/request/route.js` | Live request flow, challenge creation, status mapping. |
| `app/api/auth/otp/verify/route.js` | Challenge lookup, ownership check, verify, session issuance, challenge deletion. |

### Contract facts confirmed from the official skill

- `POST /otp/request`: `applicationId`, `password`, `subscriberId` (`tel:8801...`). Success is `S1000` with `referenceNo`.
- `POST /otp/verify`: `applicationId`, `password`, `referenceNo`, `otp`. Success is `S1000`.
- AppLink returns **HTTP 200 even on failure**; always branch on `statusCode`.
- OTP status codes used here: `S1000` success, `E1850` invalid OTP, `E1851` expired, `E1855` invalid reference, `E1313` authentication failure, `E1303` IP not allowed, `E1343` number not whitelisted.
- An OTP is valid for five minutes. `referenceNo` must stay server-side.

### How it was verified (no live calls)

- `tests/applink-live.test.js` runs the adapter against a local stub and covers success, `E1312`, `E1313`, wrong OTP, missing reference number, missing config, and timeout.
- The adapter was also run against AppLink's official `scripts/mock-applink.mjs`. The mock's `__report` returned **OK** for `otp-request` (sample), `otp-verify` (sample) and `otp-request` (fail scenario), meaning the outbound bodies match the published contract.
- Full browser smoke in live mode against that mock: `/login` showed the "AppLink OTP" notice, `/api/auth/otp/request` returned no `referenceNo`, verify returned `{"authenticated":true,"mode":"applink"}` and redirected to `/quiz`. The `OtpChallenge` row was deleted after the successful verify.

### Blockers before step 5 (real number)

1. SP/app approval and credentials are pending.
2. AppLink has no hosted sandbox; integration testing needs **Limited Production** with whitelisted numbers.
3. Vercel's outbound IP is not static and AppLink requires an IPv4 allowlist entry. Static Vercel IPs cost $100/month per project.
4. AppLink documents OTP verify as activating a subscription. Confirm OTP-only sign-in creates no paid subscription or charge.
