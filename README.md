<div align="center">

# PROSTUTI

### BCS preparation that makes every answer teach.

**Bangla-first · Topic-focused · Built around understanding**

PROSTUTI is a mobile-friendly preparation platform for Bangladesh Civil Service preliminary candidates. Browse a subject, practise one question at a time, understand the answer after submitting, and save questions to revisit.

[**Open the public demo**](https://prostuti-alpha.vercel.app) · [**View the AppQuest proposal**](submission/PROSTUTI_AppQuest2_Proposal_18Dec2026.pdf) · [**Read the demo script**](submission/DEMO_SCRIPT.md)

</div>

---

## The learning loop

**Choose a topic → Attempt an MCQ → Submit your answer → Read the explanation → Save it for later**

The answer key stays on the server until the learner submits. Untimed study and the separate timed quiz serve different needs, without forcing every learner into a countdown.

## What learners can do

- **Study by subject and topic** with an untimed, scrollable question flow.
- **Learn after answering:** correctness, explanation, and available source details are revealed after submission.
- **Save questions** to a personal collection and practise them again later.
- **Take a separate 10-question timed quiz** with server-enforced deadlines and scoring.
- **Review progress** from completed timed quizzes.

## A growing, reviewed question bank

The current active bank contains **277 verified questions across all 10 BCS preliminary subjects**:

| Coverage | Questions |
|---|---:|
| Bangladesh affairs | 59 |
| International affairs and science | 55 |
| Other seven subjects | 163 |
| **Total** | **277** |

**277 is today’s reviewed baseline, not a content ceiling.** The relational question model, paginated browse APIs, syllabus-aligned taxonomy, and reviewed seed workflow support continued growth in checked batches without changing the learner’s core experience. New questions become active only after their wording, answer, explanation, and available sources have been reviewed.

## Try the demo

The public Vercel deployment opens on the product landing page. Sign-in is clearly labelled **মক OTP মোড**: it sends no SMS and creates no paid subscription. For the mock flow, use a demo-format Banglalink number beginning with `019` and the on-screen code `123456`.

### AppLink integration status

The server-side AppLink adapter implements the published OTP request and verification contract. A controlled live request through the allowlisted egress path delivered an OTP SMS once. Verification is contract-tested against AppLink’s official local mock; live verification evidence is still being established. The public deployment remains in mock mode.

Live OTP verification activates the AppLink subscription. The configured offer is **1 BDT per day**, shown before the user gives explicit consent. Never use a real number or verify an OTP unless the subscriber understands and accepts those terms.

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

   Open [http://localhost:3000](http://localhost:3000). Signed-out visitors see the landing page; **/login** starts mock OTP sign-in. The public product overview is also available at **/about**.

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
