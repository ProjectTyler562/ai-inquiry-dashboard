# AI Inquiry Dashboard

A full-stack web app that helps small businesses manage customer inquiries.
Customers submit questions through a public form; the business owner sees them
in a dashboard where AI (Claude) summarises, categorises and prioritises each
inquiry and drafts a suggested reply. **A human always reviews replies — nothing
is sent automatically.**

**Live site: [ai-inquiry-dashboard.vercel.app](https://ai-inquiry-dashboard.vercel.app)**. Click **Try the demo dashboard** to look around with made-up inquiries (no sign-up), or send a message through the [contact form](https://ai-inquiry-dashboard.vercel.app/contact).

| Home page | Dashboard (demo mode) | Inquiry with AI analysis |
| --- | --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Inquiry dashboard](docs/screenshots/dashboard.png) | ![Inquiry detail with AI analysis](docs/screenshots/inquiry.png) |

## Tech stack

| Layer | Tool |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL ([Neon](https://neon.tech)) via [Prisma](https://www.prisma.io) ORM |
| Validation | [Zod](https://zod.dev) |
| AI | [Claude API](https://docs.claude.com) (Anthropic) |
| Testing | [Vitest](https://vitest.dev) |
| CI | GitHub Actions (lint, type-check, tests, build) |
| Hosting | Vercel |

## Database design

```
inquiries 1 ──── 0..1 inquiry_analyses   (AI summary, category, priority)
    │
    └──────── 0..* response_drafts       (AI-suggested replies, owner-editable)
```

- **inquiries** — the customer's original submission plus its status (`NEW`, `IN_PROGRESS`, `COMPLETED`).
- **inquiry_analyses** — AI output is stored separately so customer data is never overwritten, and records which model produced it.
- **response_drafts** — every suggested reply, with an `edited` flag once the owner changes it.

Full schema: [`prisma/schema.prisma`](prisma/schema.prisma)

## Getting started

**Prerequisites:** Node.js 20.19+ and a free [Neon](https://neon.tech) Postgres database.

```bash
npm install                 # installs dependencies and generates the Prisma client
cp .env.example .env        # then paste your DATABASE_URL (and optionally ANTHROPIC_API_KEY) into .env
npm run db:migrate          # creates the database tables
npm run db:seed             # optional: (re)creates the 8 demo inquiries
npm run auth:setup          # choose the owner password for /dashboard (hidden as you type)
npm run dev                 # http://localhost:3000
```

**Owner login:** `/dashboard` is protected by a single owner password. Only a scrypt hash of it is stored, and the session is a signed cookie (a JWT made with `jose`). `src/proxy.ts` redirects signed-out visitors to `/login`, and every dashboard page and server action checks the session again with `requireViewer()`, so a request that skips the proxy is still refused.

AI features are optional: without `ANTHROPIC_API_KEY` the app still works and the dashboard shows that AI is turned off. The model is set in one place, `src/lib/ai/client.ts`. Reply drafts only use the business facts in `src/lib/business.ts` (a demo bakery: change them to match a real business) and leave placeholders like `[price]` for anything else.

### Demo mode, spam protection and limits

- **Demo mode.** "Try the demo" signs the visitor in with a 2-hour demo session. Every database query filters on an `isDemo` flag, so demo visitors only ever see and change the 8 made-up sample inquiries, never real ones. The samples are rebuilt from `src/lib/demo/sample-inquiries.ts` when someone starts the demo and the last reset was over an hour ago.
- **Spam protection** on the contact form: a hidden "honeypot" field that only bots fill in, a check that the form wasn't submitted within 3 seconds of clicking into it, and at most 5 messages per hour from one IP address. IPs are stored only as a salted SHA-256 hash. Bots get a fake "thanks" so they don't learn what tripped them.
- **AI cost limits.** Every Claude request is counted in an `ai_calls` table. Demo visitors share a daily limit (`AI_DEMO_DAILY_LIMIT`, default 25) and the owner has a separate one (`AI_DAILY_LIMIT`, default 200), both over a rolling 24 hours.
- **Logging.** `src/lib/log.ts` writes one JSON line per event (inquiry saved, spam blocked, AI call done and how long it took, sign-ins), which Vercel's log viewer can search. Customer names, emails and messages are never logged.

### Deploying (Vercel)

1. Import the GitHub repo on [vercel.com](https://vercel.com) (framework: Next.js, default build settings).
2. In **Settings → Environment Variables**, add `DATABASE_URL`, `ANTHROPIC_API_KEY`, `AUTH_SECRET` and `OWNER_PASSWORD_HASH`, plus optionally `AI_DAILY_LIMIT` and `AI_DEMO_DAILY_LIMIT` (the easiest way is to paste your whole `.env` into the first Key box).
3. Deploy. Every push to `main` redeploys automatically. If you change the database schema, run `npm run db:deploy` against the production database.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run unit tests |
| `npm run lint` / `npm run typecheck` | Code quality checks (also run in CI) |
| `npm run db:migrate` | Apply schema changes to the database |
| `npm run db:seed` | Reset the demo data to the 8 sample inquiries (only touches demo rows) |
| `npm run auth:setup` | Set or change the owner password (writes `AUTH_SECRET` and a scrypt hash to `.env`; restart the dev server after) |
| `npm run db:studio` | Browse the database in a GUI |

## Roadmap

- [x] **Phase 0** — Project setup, database schema, validation, tests, CI
- [x] **Phase 1** — Customer inquiry form saved to the database (`/contact`)
- [x] **Phase 2** — Owner dashboard: list, search, status filter, detail view, status updates (`/dashboard`)
- [x] **Phase 3** — AI analysis: summary, category, priority (automatic on new inquiries, or "Analyze with AI" on the detail page)
- [x] **Phase 4** — AI reply drafts the owner edits, saves, then copies or opens in their email app (never sent automatically)
- [x] **Phase 5** — Owner login (password page, signed 7-day session cookie, every dashboard page and action checks it) + deployment on Vercel
- [x] **Phase 6** — Demo mode (sample data, separate session, hourly reset), spam protection, AI usage limits, structured logging, home page and error pages

## What I learned

- **Keeping a human in the loop is a design decision, not a disclaimer.** The AI never sends anything. It writes a draft, the owner edits it, and the app records whether it was edited. Reply drafts may only use the business facts in `src/lib/business.ts` and must leave placeholders like `[price]` instead of guessing, because a confident wrong price is worse than a gap the owner can see.
- **Treat AI output like any other untrusted input.** Claude's analysis comes back as JSON that is checked against a Zod schema, the same library that validates the contact form. If the output is cut off or doesn't match, the app shows a clear error instead of saving half an answer.
- **Server actions are public endpoints.** Hiding a button isn't security. Every dashboard action checks the session again on the server, and every database query filters by owner or demo, so a demo visitor can't reach real data even by sending requests by hand.
- **Making a project safe to show publicly is its own piece of work.** The demo needed its own session type, sample data that resets, a daily cap on AI calls so a stranger can't run up the API bill, and spam protection on a form anyone can submit.
- **Secrets need handling from day one.** Passwords are stored only as scrypt hashes, IP addresses only as salted hashes, and logs never contain customer details. When an API key was accidentally shown on screen, I rotated it: new key, update it locally and on Vercel, redeploy, then delete the old one.
- **Small phases with tests and CI kept it manageable.** Building in seven phases (0 to 6), each ending with lint, type checks, unit tests and a production build passing on GitHub Actions, meant a broken change showed up straight away instead of piling up.

### What I'd add next

- An email notification to the owner when a new inquiry arrives.
- Sending the approved reply from the dashboard instead of copying it into an email app.
- A small stats page (inquiries per week, by category and priority).
