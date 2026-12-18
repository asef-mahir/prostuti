<div align="center">

# PROSTUTI

### BCS preparation built around understanding—not just scoring.

**Bangla-first · Topic-focused · Built around understanding**

PROSTUTI is a mobile-friendly, Bangla-first preparation platform for Bangladesh Civil Service preliminary candidates. Learners browse by subject and topic, answer one question at a time, see an explanation after submitting, and save questions to revisit.

[**Open the public demo**](https://prostuti-alpha.vercel.app) · [**View the AppQuest proposal**](submission/PROSTUTI_AppQuest2_Proposal_18Dec2026.pdf)

</div>

---

## The learning loop

**Choose a topic → Attempt an MCQ → Submit your answer → Read the explanation → Save it for later**

The answer key stays on the server until the learner submits. Untimed study and the separate timed quiz serve different needs, without forcing every learner into a countdown.

## Product experience

### A welcoming public entry

Signed-out visitors land on the product overview, see the current question-bank coverage, and choose when to continue to sign-in. After a verified session, the same root route presents a practice hub rather than starting a quiz automatically.

### Untimed subject and topic study

Learners browse the syllabus-aligned subject and topic catalog, then work through a scrollable set of MCQs. Initial question lists do not contain answer keys. The server reveals correctness, explanation, and available source details only after the learner submits a selected answer.

### Personal review and timed practice

Bookmarks create a user-owned saved-question collection. The separate ten-question timed quiz provides a pace check; the server validates answers, enforces the deadline, calculates the score, and reveals results after submission.

## What learners can do

- **Study by subject and topic** with an untimed, scrollable question flow.
- **Learn after answering:** correctness, explanation, and available source details are revealed after submission.
- **Save questions** to a personal collection and practise them again later.
- **Take a separate 10-question timed quiz** with server-enforced deadlines and scoring.
- **Review progress** from completed timed quizzes.

## Reviewed content, designed to grow

The current active bank contains **277 verified questions across all 10 BCS preliminary subjects**:

| Coverage | Questions |
|---|---:|
| Bangladesh affairs | 59 |
| International affairs and science | 55 |
| Other seven subjects | 163 |
| **Total** | **277** |

**277 is today’s reviewed baseline, not a content ceiling.** The relational question model, paginated browse APIs, syllabus-aligned taxonomy, and reviewed seed workflow support continued growth in checked batches without changing the learner’s core experience. New questions become active only after their wording, answer, explanation, and available sources have been reviewed. As readership and content volume grow, query performance and operational capacity can be measured and tuned; no untested throughput claim is made.

The team maintains a coverage map and content audit alongside the question bank. This keeps subject depth visible and gives future content batches a consistent review path.

## Try the demo

The public Vercel deployment opens on the product landing page. Sign-in is clearly labelled **মক OTP মোড**: it sends no SMS and creates no paid subscription. For the mock flow, use a demo-format Banglalink number beginning with `019` and the on-screen code `123456`.

### AppLink integration status

The server-side AppLink adapter implements the published OTP request and verification contract. A controlled live request through the allowlisted egress path delivered an OTP SMS once. Verification is contract-tested against AppLink’s official local mock; live verification evidence is still being established. The public deployment remains in clearly labelled mock mode.

Live OTP verification activates the AppLink subscription. The configured offer is **1 BDT per day**, shown before the user gives explicit consent. Never use a real number or verify an OTP unless the subscriber understands and accepts those terms.

## Routes at a glance

| Route | Purpose | Access |
|---|---|---|
| `/` | Public landing page; signed-in practice hub | Public / signed-in |
| `/about` | Landing-page alias | Public |
| `/login` | Phone OTP sign-in | Public |
| `/prepare` | Subject and topic practice | Signed-in |
| `/prepare/saved` | Saved questions | Signed-in |
| `/quiz` | Ten-question timed quiz | Signed-in |
| `/progress` | Personal quiz progress | Signed-in |
| `/subscription` | Subscription status and cancellation | Signed-in |

## How the application is structured

```text
Browser
  └── Next.js App Router pages
        └── authenticated route handlers
              ├── Prisma → Supabase PostgreSQL
              └── server-side AppLink adapter
```

- The browser never receives AppLink credentials, the OTP reference, or answer keys before the allowed reveal.
- Protected operations derive identity from a verified, HttpOnly session cookie.
- Quiz deadlines, answer validation, and scores are enforced on the server.
- Saved questions and attempts are scoped to their owner.
- AppLink credentials remain server-side; do not put them in `NEXT_PUBLIC_` variables.

## Technology

**Next.js App Router · JavaScript · Prisma · Supabase PostgreSQL · Vercel**

Mock and live OTP modes use the same server-side adapter interface. The Vercel preview stays in labelled mock mode; live AppLink testing is restricted to an allowlisted server path.

## Run locally

Requirements: Node.js 20.12 or newer and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local`. Configure a development database and a private `SESSION_SECRET` of at least 32 bytes. Keep `.env.local` private and out of Git.

3. Keep `AUTH_MODE="mock"` for ordinary local development. On a new, empty development database only, run the project migration and seed commands after confirming the database target:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. Start the application:

   ```bash
   npm run dev
   ```

   For ordinary local development, keep `AUTH_MODE="mock"`; `npm run dev` uses port **3000** by default and the login labels the no-SMS mock flow. Signed-out visitors see the landing page, and the public product overview is also available at **/about**.

### Controlled live AppLink test

The separate, proxy-configured production server used for controlled AppLink testing is at **http://localhost:3001** while that server and its SSH tunnel are running. Port 3001 is the live-test path; port 3000 is the standard development server. They are separate processes, so use the URL matching the mode you intend to test. Vercel remains in labelled mock mode.

> **Live mode is not a mock.** `AUTH_MODE="applink"` sends real provider requests. It requires approved credentials, an allowlisted static egress IP, a whitelisted `019` test number, and the subscriber’s informed consent to the displayed charge. Do not use it for routine testing or repeated requests.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

## Project guide

- `PROJECT_CONTEXT.md` — product scope and architecture
- `EXECUTION_PLAN.md` — staged implementation plan
- `TASK_BOARD.md` — current project and release status
- `DECISIONS.md` — approved technical/product decisions
- `QUESTION_BANK_COVERAGE.md` — current subject and topic coverage
- `CONTENT_BANK_AUDIT.md` — content review notes and limitations
- `submission/PROSTUTI_AppQuest2_Proposal_18Dec2026.pdf` — current eight-page proposal

## Team

**Team ADALINE · Inter-University · Shahjalal University of Science and Technology**

Muhammad Mahir Asef · Saifuddin Mamon · Sarwer Kamal
