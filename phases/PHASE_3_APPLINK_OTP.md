# PHASE 3 — Real Applink OTP

Do not make live AppLink calls until SP/app approval, credentials, an allowed static egress IP, and an approved test number are confirmed. The adapter and routes can be prepared before credentials arrive.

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
| `lib/applink/live.js` | OTP request/verify plus subscription-unregister adapter. Restricts this app to Banglalink `019` numbers, converts phone entry to the OTP `tel:` form, and sends unregister action `"0"`. |
| `lib/applink/index.js` | Selects the adapter from `AUTH_MODE`. Default is `mock`. |
| `lib/applink/challenges.js` | `OtpChallenge` store: server-held `referenceNo`, 5-minute TTL, 5 attempts, 3 requests per 10 minutes. |
| `lib/auth/otp-cookie.js` | HttpOnly challenge-id cookie, `Path=/api/auth/otp`, `Max-Age=300`. |
| `app/api/auth/otp/request/route.js` | Live request flow, consent gate, challenge creation, status mapping. |
| `app/api/auth/otp/verify/route.js` | Challenge lookup, ownership check, verify, subscription status gate, session issuance, challenge deletion. |
| `app/api/auth/subscription/unregister/route.js` | Authenticated opt-out; derives the subscriber from the session and server-side subscription record, sends `action: "0"`, and confirms the returned status. |
| `app/api/applink/subscription/notify/route.js` | Subscriber notification callback: constant-time password check, state mirror, `S1000` acknowledgement. |
| `lib/applink/subscription.js` | Status gate (`REGISTERED` / `TRIAL`), `tel:` → E.164 conversion, notification parsing, password redaction. |
| `app/subscription/page.js` | Authenticates the user and loads only their subscription status from the database. |
| `app/subscription/subscription-client.js` | Dedicated Subscription page; shows the real cancellation control only in live mode. Mock mode explains no carrier subscription exists. |
| `app/progress/progress-client.js`, `app/quiz/quiz-client.js`, `app/result/[id]/page.js` | Signed-in navigation links to Subscription management. |
| `lib/applink/terms.js` | Reads the disclosed price and frequency from server-side environment variables. |

### Subscription coupling (decided)

AppLink has no OTP-only service. The OTP endpoints are enabled by the Subscription service, and a successful verify activates the subscription and charges it. The portal's daily charging dropdown starts at 1.00 BDT, so the team accepted 1 BDT/day.

For a web form, OTP verify is the register/opt-in step. Do not follow it with another `subscription/send` call using `action: "1"`. Unsubscribe is separate: the authenticated in-app cancellation button calls `POST /subscription/send` with string `action: "0"`. The exact `subscriberId` returned by OTP verify is stored and sent back unchanged. `S1000` alone is not treated as proof of cancellation; the returned `subscriptionStatus` must normalize to `UNREGISTERED` (the documented sample includes a trailing period).

Consequences implemented:

- The login page shows the price and frequency and requires an **unticked** consent checkbox before a code can be requested. The disclosed terms are stored on the `OtpChallenge` row.
- Verify accepts only `REGISTERED` or `TRIAL`. `REG_PENDING` returns 402, other statuses return 403, and neither creates a session.
- Quiz start re-checks the mirrored subscription status, so a cancelled or blocked subscriber cannot keep using a 7-day cookie.
- The subscriber notification callback mirrors state changes (renewal failure, `STOP`, operator removal) into `SubscriptionState`.

In Limited Production only whitelisted numbers can subscribe, so testing charges the team's own SIM only. Unsubscribe the test number after testing.

### Contract facts confirmed from the official skill

- `POST /otp/request`: `applicationId`, `password`, `subscriberId` (`tel:8801...`). Success is `S1000` with `referenceNo`.
- `POST /otp/verify`: `applicationId`, `password`, `referenceNo`, `otp`. Success is `S1000`.
- AppLink confirmed this provisioning accepts Banglalink numbers beginning `019` only. The application rejects other prefixes in both mock and live OTP flows.
- AppLink returns **HTTP 200 even on failure**; always branch on `statusCode`.
- OTP status codes used here: `S1000` success, `E1850` invalid OTP, `E1851` expired, `E1855` invalid reference, `E1313` authentication failure, `E1303` IP not allowed, `E1343` number not whitelisted.
- An OTP is valid for five minutes. `referenceNo` must stay server-side.

### How it was verified (no live calls)

- `tests/applink-live.test.js` runs the adapter against a local stub and covers the `019` restriction, success, `E1312`, `E1313`, wrong OTP, missing reference number, missing config, and timeout.
- The same local stub verifies that OTP verify preserves the returned `subscriberId`, and that in-app cancellation sends `POST /subscription/send` with the exact id and string `action: "0"`; its `UNREGISTERED.` result is normalized before the UI reports success.
- `tests/subscription.test.js` and `tests/subscription-terms.test.js` cover the status gate, `tel:` conversion, notification parsing, password redaction, and fail-closed terms.
- The adapter was also run against AppLink's official `scripts/mock-applink.mjs`. The mock's `__report` returned **OK** for `otp-request` (sample), `otp-verify` (sample) and `otp-request` (fail scenario), meaning the outbound bodies match the published contract.
- Full browser smoke in live mode against that mock: `/login` showed the "AppLink OTP" notice with an unticked consent box and a disabled button, `/api/auth/otp/request` rejected a request without consent with 400, returned no `referenceNo` when consent was given, and verify returned `{"authenticated":true,"mode":"applink"}` and redirected to `/quiz`.
- Callback smoke: `POST /api/applink/subscription/notify` with the configured password returned `S1000`, a wrong password returned 401, and the response never contained the password. The database mirrored `REGISTERED` / `daily`.
- Status gate smoke: `/api/quiz/start` returned 201 while `REGISTERED`, 402 after an `UNREGISTERED` notification, and 201 again after restoring `REGISTERED`.
- The `OtpChallenge` row was deleted after each successful verify.
- Additive migration `20261129000100_store_applink_subscriber_id` is applied; existing subscription records remain valid with a nullable subscriber-id field.

### Deployed demo (Vercel)

The app is live at **https://prostuti-alpha.vercel.app**, built from the GitHub repo on Vercel Hobby. It runs `AUTH_MODE=mock` with `ALLOW_MOCK_OTP_IN_PRODUCTION=true`, because Vercel's egress IP cannot be added to the AppLink allowlist. The login page labels mock mode ("মক OTP মোড") and shows the fixed `123456` code, so the public demo is usable before approval.

Verified against the deployment: `/api/health` 200; mock OTP request 200 with the code; verify 200 and a `Secure`, `HttpOnly`, `SameSite=Lax` session cookie; `/api/quiz/start` 201 with 10 questions and no `correctOptionIndex`; `/api/progress` 200; a wrong code 401; browser UI shows the label and code with no console errors. The callback returns 503 `E1603` while `APPLINK_PASSWORD` is unset, and 401 `E1313` for a wrong password once it exists.

### Blockers before step 5 (real number)

1. SP/app approval and credentials are pending.
2. AppLink has no hosted sandbox; integration testing needs **Limited Production** with whitelisted numbers.
3. AppLink requires the static egress IPv4 of the machine making API calls. The ISP address observed via ipify changes, so it is not confirmed static. Vercel Hobby also has changing egress; Vercel Static IPs are a Pro add-on at $100/month per project plus private data transfer. A developer ISP IP only works when the backend call originates from that network, not from Vercel.
4. The portal requires a public HTTPS notification URL and does not allow disabling subscriber notifications for this app. Paste `https://prostuti-alpha.vercel.app/api/applink/subscription/notify` before submitting.
