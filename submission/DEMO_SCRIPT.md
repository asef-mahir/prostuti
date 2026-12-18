# PROSTUTI — two-minute English demo script

**Purpose:** Show the currently deployed BCS preparation experience truthfully. The public deployment runs clearly labelled mock OTP: it sends no SMS and creates no real subscription. The AppLink live adapter is implemented server-side, but the real live OTP test is still blocked by source-IP allowlisting (`E1303`). Never present mock as live.

**Before recording**

- Open https://prostuti-alpha.vercel.app in a clean browser window. Signed-out visitors are redirected from `/` to `/login`; confirm the **মক OTP মোড** notice is visible.
- Use a Banglalink-format `019XXXXXXXX` demo number. Tick the demo acknowledgement, choose **ডেমো কোড নিন**, and use the on-screen mock code (`123456`). Do not show personal account information.
- Keep browser zoom at 100% and use a readable desktop/mobile width.
- Do not show developer tools, cookies, environment files, credentials, or private database data.
- The public product overview is at `/about`. The signed-in hub has a sign-out control for resetting between runs.

| Time | On screen | Narration |
|---|---|---|
| 0:00–0:12 | Login screen (`/`) with the mock-mode notice. | “This is PROSTUTI, a Bangla-first BCS preparation site. The site opens at sign-in. This public deployment is running in clearly labelled mock OTP mode, so no SMS is sent and no subscription charge is made.” |
| 0:12–0:28 | Enter an `019` demo number, tick the demo acknowledgement, request the code, show the on-screen mock code, and verify it. | “For this demo I use a demo Banglalink-format number. The mock flow mirrors the OTP screen without sending an SMS. On a live allowlisted host, the server-side AppLink adapter would call AppLink OTP request and verify, and verification would activate the disclosed subscription.” |
| 0:28–0:40 | Land on the signed-in practice hub. Point out the four practice choices, the mode badge, and sign-out. | “After sign-in, the app lands on the practice hub instead of starting a quiz unexpectedly. The quiz starts only when the learner explicitly chooses it.” |
| 0:40–1:00 | Open **বিষয়ভিত্তিক অনুশীলন**; select a subject and topic; submit one MCQ answer; show the revealed explanation and source; collapse the answer. | “Study mode is untimed and scrollable. The answer key is not shown in the question list. After I submit one answer, the server reveals that question’s correctness, explanation, and available source.” |
| 1:00–1:12 | Bookmark a question and open **সংরক্ষিত প্রশ্ন**. | “A learner can bookmark a question and find it later in their own saved-question collection, where it can be practised again.” |
| 1:12–1:28 | Back to the hub, then open **সময়বদ্ধ কুইজ**; show the start card and the ten-question timer UI. | “The timed mode is separate. It waits on the start card; the learner presses **কুইজ শুরু করুন**. The browser timer is only a guide—answer validation, deadlines, and scoring are enforced on the server.” |
| 1:28–1:42 | Show the progress screen or subscription page. | “Progress summarizes completed attempts for the signed-in learner. On this deployment the subscription page clearly says mock mode with no real subscription. On a live allowlisted host it shows the AppLink subscription status and cancellation.” |
| 1:42–2:00 | Open `/about`, point to the coverage disclosure, then close. | “The bank currently has 277 verified questions across the ten BCS preliminary subjects. The AppLink live adapter is implemented and covered by contract tests, but a successful real OTP call is still pending source-IP allowlist confirmation, so we are not claiming live AppLink verification yet.” |

## Recording checklist

- Keep the video at or below two minutes; use cuts only if they do not hide important behavior.
- Show only the deployed product and the explicit mock-mode notice; do not imply the mock is real OTP.
- Avoid claiming that every answer was independently checked against an official key. The content audit records the actual verification limits.
- Verify the final video link opens in a signed-out/private browser window before adding it to a submission form.
- If the demo flow fails, stop and fix/retest before recording rather than editing around an incorrect claim.

## Demonstrating to the AppLink team

### If a live allowlist is confirmed before the meeting

- Get explicit team approval first: each real OTP verify can activate and charge the configured subscription. Confirm the price and frequency shown on the login screen match the portal exactly, and confirm the demo number is whitelisted.
- The temporary live path uses a static-IP egress proxy: EC2 `prostuti-egress-proxy` in `ap-south-1` has Elastic IP **`16.4.125.82`** and Squid listening only on EC2 localhost `127.0.0.1:3128`. The laptop reaches it through an SSH tunnel (`-L 3128:127.0.0.1:3128`); the instance's SSH security group allows `45.118.68.0/29` because the demo network's public egress rotates inside that range.
- Confirm AppLink has allowlisted **`16.4.125.82`**. From the laptop, verify proxy egress before touching the app:
  ```powershell
  curl.exe -x http://127.0.0.1:3128 https://ifconfig.me/ip
  ```
  It must print `16.4.125.82`.
- Use `npm run build` and `npm start` locally with `AUTH_MODE=applink`, `NODE_USE_ENV_PROXY=1`, `HTTPS_PROXY=http://127.0.0.1:3128`, and `NO_PROXY=localhost,127.0.0.1`; the `next dev` login reload loop was previously unstable. The proxy is only for local live verification — Vercel stays on labelled mock mode.
- Run one controlled flow: root → login shows **AppLink OTP** (not **মক OTP মোড**) and the unticked consent box → request OTP → real SMS code → verify → practice hub → subscription page showing active status. If verify succeeds, confirm with AppLink whether to cancel the 1 BDT/day subscription afterward via the subscription page.
- If AppLink returns `E1303`, stop immediately. Record only the status code and ask AppLink support for the observed source IP. Do not repeat live attempts or retry with fresh requests until the allowlist is confirmed.

### If live OTP is still blocked

- Use the deployed mock flow above and keep the **মক OTP মোড** label visible.
- Show the server-side integration pieces without exposing secrets: the live adapter (`lib/applink/live.js`, OTP and subscription route handlers), the callback URL `https://prostuti-alpha.vercel.app/api/applink/subscription/notify`, and the portal configuration.
- State plainly that previous live attempts returned `E1303` (source IP not allowlisted), and ask the AppLink team to confirm the observed source IP / allowlist the demo machine.
- Do not retry live OTP or claim live AppLink success while the blocker remains.
- Never show `.env` files, `APPLINK_PASSWORD`, session tokens, `referenceNo`, or real subscriber data on screen.
