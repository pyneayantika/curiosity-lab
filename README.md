# Curiosity Lab

Curiosity Lab is a mobile-first web app that turns a child's everyday questions about the natural world into
fun, structured science discovery. It is for children aged 6 to 11 (using a parent's phone with light help) and
their working parents in urban India, who often lack the time and subject knowledge to answer "what is this?"
and "why?" in the moment. A 5-minute daily habit lets the screen spark curiosity, a real-world outdoor mission
complete it, and a 2-minute Evening Card keep the parent involved. The pilot covers nature only (plants,
insects and birds) for families in Pune.

## Tech stack

All on free tiers (budget is zero):

- **Framework:** Next.js (App Router) with TypeScript (strict)
- **Styling:** Tailwind CSS
- **Auth, database, storage:** Supabase, with Row Level Security on every table
- **AI (vision and text):** Gemini API, called only from server routes
- **Validation:** zod
- **Analytics:** PostHog
- **Hosting:** Vercel

## Project docs

- [CLAUDE.md](CLAUDE.md): how to build this product (rules, stack, definition of done)
- [docs/brief.md](docs/brief.md): the problem, who has it and why it is worth solving
- [docs/prd.md](docs/prd.md): Phase 1 product requirements
- [docs/build-plan.md](docs/build-plan.md): build order and acceptance criteria
- [docs/ai-safety.md](docs/ai-safety.md): rules and test cases for AI answers to children
- [docs/decisions.md](docs/decisions.md): log of product and technical decisions
- [docs/content-review.md](docs/content-review.md): how species and Sparks are checked before children see them

## Run it locally

Needs Node.js 20.9 or newer.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values (never commit `.env.local`).
3. `npm run dev`, then open http://localhost:3000

Checks (all must pass before merging): `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

Database privacy check: `npm run test:db` runs the migrations and `supabase/tests/rls_isolation.sql`
on a throwaway local Postgres (needs Postgres 15+ installed). The same SQL file can be pasted into the
Supabase SQL Editor; it rolls back and leaves no data.
