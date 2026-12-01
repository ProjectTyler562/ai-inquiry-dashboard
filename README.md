# AI Inquiry Dashboard

A full-stack web app that helps small businesses manage customer inquiries.
Customers submit questions through a public form; the business owner sees them
in a dashboard where AI (Claude) summarises, categorises and prioritises each
inquiry and drafts a suggested reply. **A human always reviews replies — nothing
is sent automatically.**

> 🚧 Work in progress — built in phases. See [Roadmap](#roadmap).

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
npm run db:seed             # optional: adds 8 demo inquiries
npm run dev                 # http://localhost:3000
```

AI features are optional: without `ANTHROPIC_API_KEY` the app still works and the dashboard shows that AI is turned off. The model is set in one place, `src/lib/ai/client.ts`. Reply drafts only use the business facts in `src/lib/business.ts` (a demo bakery: change them to match a real business) and leave placeholders like `[price]` for anything else.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run unit tests |
| `npm run lint` / `npm run typecheck` | Code quality checks (also run in CI) |
| `npm run db:migrate` | Apply schema changes to the database |
| `npm run db:seed` | Add demo inquiries (safe to re-run; only touches @example.com rows) |
| `npm run db:studio` | Browse the database in a GUI |

## Roadmap

- [x] **Phase 0** — Project setup, database schema, validation, tests, CI
- [x] **Phase 1** — Customer inquiry form saved to the database (`/contact`)
- [x] **Phase 2** — Owner dashboard: list, search, status filter, detail view, status updates (`/dashboard`)
- [x] **Phase 3** — AI analysis: summary, category, priority (automatic on new inquiries, or "Analyze with AI" on the detail page)
- [x] **Phase 4** — AI reply drafts the owner edits, saves, then copies or opens in their email app (never sent automatically)
- [ ] **Phase 5** — Owner login + deployment
- [ ] **Phase 6** — Spam protection, logging, polish, demo mode

## What I learned

_Filled in as the project progresses._
