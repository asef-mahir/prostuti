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
