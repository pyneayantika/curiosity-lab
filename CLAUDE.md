# CLAUDE.md: Curiosity Lab

Read this file fully before every task. It is the source of truth for how to build this product.
If a request conflicts with this file, stop and ask before writing code.

## 1. What we are building

Curiosity Lab is a mobile-first web app, installable on phones as an app (PWA now; store apps later, one
codebase), that turns a child's everyday observations into fun, structured, real-world learning. The pilot is
**nature first**: Nature Discovery (plants, insects, birds around the child in Pune) is the live subject; other
subjects (for example Nature Maths, Think Like a Scientist, Earth Care Habits) are added later through the same
real-world loop and appear only as "coming soon" until built.

- **Primary user:** children aged 6 to 11, using a parent's phone with light help. (Ages 3 to 6 are a later
  phase; do not build for them unless asked.)
- **Decision-maker:** a working parent who has about 2 minutes a day.
- **Core promise:** "Your child's questions get answered and turned into discovery."
- **Core loop:** Notice, Know, Wonder, Do (real-world mission), Connect (nature map), Care, then a
  2-minute Parent Evening Card.
- **North star:** real-world missions completed per week (tracked per active child).

Full product plan: `docs/prd.md`. Build order: `docs/build-plan.md`. AI rules: `docs/ai-safety.md`.

## 2. Product principles (apply to every screen)

1. The screen sparks, the real world completes. Every Spark ends with an offline mission.
2. Playful, never exams. The app is gamified, but every reward comes from exploring the real world
   (missions done outside): badges, a nature collection, gentle weekly progress, Pip the guide.
   Never points, scores, leaderboards, comparing children, penalties, timers, rewards for screen time,
   or "wrong answer" screens. Missing a day never takes anything away.
3. Short sessions. A child session should take about 5 minutes. Never add infinite feeds or autoplay.
4. The parent is a guide, not replaced. Parent views are calm, short, and text-first.
5. Accessible by default: works on a low-end Android phone on a slow 4G connection.

## 3. Tech stack (all free tier, budget is zero)

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript (strict) | One codebase for pages and API routes |
| Styling | Tailwind CSS | Large tap targets, high contrast |
| Auth, database, storage | Supabase (free tier) | Row Level Security on every table |
| AI (vision + text) | Gemini API free tier, called only from server routes | See `docs/ai-safety.md` |
| Validation | zod | Validate every request body and AI response |
| Analytics | PostHog free tier | Events listed in `docs/build-plan.md` |
| Hosting | Vercel free tier | Preview URL for every branch; functions in Mumbai (`bom1`) next to the database |
| Installable app | PWA: Next.js web manifest + a small hand-written service worker | No extra package. Works offline for today's Spark |
| Store apps (Phase 1.5) | Capacitor shell around the same app; Google Play first | Ask before adding. Must pass Google Play Families and Apple Kids Category rules |

Do not add paid services, new frameworks or large libraries without asking first.
Before adding any npm package, state why it is needed and confirm it is actively maintained.

## 4. Folder structure

```
app/
  (public)/          landing page, sample Spark
  (parent)/          sign-up, consent, child profile, Evening Card, settings
  (kid)/             today, ask, map
  api/ask/           AI answer endpoint (server only)
components/          small, reusable UI pieces
lib/
  supabase/          server and browser clients
  ai/                prompt builder, safety filter, response schema
  analytics/         event helpers
content/
  species.json       curated Pune species list (source of truth for names and safety flags)
  sparks/            one file per daily Spark
supabase/migrations/ SQL for tables and RLS policies
docs/                brief.md, prd.md, build-plan.md, ai-safety.md, decisions.md
tests/               unit tests (safety filter, schemas) and e2e smoke tests
```

## 5. Security and privacy rules (non-negotiable)

This product handles data about children. Treat every rule here as a hard requirement.

**Secrets**
- Never write an API key, password or token into any file in the repo. Read them from environment
  variables only. Keep `.env.example` updated with variable names and no values.
- `.env*` files (except `.env.example`) must stay in `.gitignore`.
- AI and Supabase service-role keys are used only in server code. Nothing secret may use the
  `NEXT_PUBLIC_` prefix.

**Children's data**
- A parent account must exist and parental consent must be recorded before any child profile is created.
- Store only: child nickname, age band (6 to 8 or 9 to 11), avatar, city. Never full name, birth date,
  school, exact address or contact details.
- Strip EXIF metadata (including GPS location) from every uploaded photo on the server before storing
  or sending it anywhere.
- Never store or send photos that show a child's face. Ask the child to photograph only the plant or animal;
  the UI must say so.
- No public profiles, no sharing between children, no chat between users.
- Parents can delete the child profile and all its data from Settings. Deletion must be real (rows and files).
- Never log child questions, photos or names to the console, analytics or error tools. Log event names and
  anonymous IDs only.

**Database**
- Enable Row Level Security on every table in the same migration that creates it.
- A parent can read and write only their own rows and their own child's rows. Write the policy, then write a
  test or SQL check that proves another user cannot read the data.

**API routes**
- Validate every input with zod. Reject anything unexpected with a clear 4xx error.
- Limit image uploads to JPEG or PNG under 4 MB.
- Rate-limit `/api/ask` per child (default: 30 questions per day) to protect the free AI quota.
- Return friendly, child-safe error messages. Never show stack traces to users.

## 6. AI answer rules (summary)

Full rules, system prompt and test cases are in `docs/ai-safety.md`. In short:
- Answers are for a child aged 6 to 11: short sentences, simple words, warm tone, 2 to 4 sentences.
- Every answer is returned as JSON that matches the schema in `lib/ai/schema.ts`; invalid JSON is rejected and
  replaced by a safe fallback message.
- If the species is not confidently identified, say "I'm not sure" and ask a clarifying question. Never guess
  a name.
- Anything that could be dangerous (plants, insects, snakes, mushrooms, berries) must carry the line
  "Look, don't touch. Ask a grown-up first." Never say something is safe to eat or touch.
- Off-topic, personal or upsetting questions get a gentle redirect to a grown-up, never an answer.

## 7. Code quality rules

- TypeScript strict mode. No `any` unless explained in a comment.
- Small files and functions. One component per file.
- Every user-facing string is short, kind and written for a child (kid space) or a busy parent (parent space).
- Handle loading, empty and error states on every screen.
- Mobile-first: design at 360 px wide first. Tap targets at least 44 px.
- Accessibility: semantic HTML, alt text on images, readable contrast, works with screen readers.

## 8. How to work on a task

1. Read this file, then the relevant section of `docs/build-plan.md`.
2. Restate the task and the acceptance criteria in 3 to 5 lines before coding.
3. If anything is unclear or would break a rule above, ask instead of guessing.
4. Work in small commits on a feature branch. Never push directly to `main`.
5. When done, run the checks in section 9 and report the results honestly.
6. End with a plain-English summary for a non-technical product owner: what changed, why, how to test it on the
   Vercel preview link, and any risks or follow-ups.
7. If a product decision was made, add one line to `docs/decisions.md` (date, decision, reason).

## 9. Definition of done (every task)

A task is done only when all of these pass:
- [ ] `npm run lint` passes with no errors
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes, including the AI safety tests
- [ ] `npm run build` succeeds
- [ ] No secrets, child data or `console.log` of user content in the diff
- [ ] New tables have RLS policies and a check that proves isolation
- [ ] The feature works at 360 px width with loading, empty and error states
- [ ] Acceptance criteria from `docs/build-plan.md` are met and listed in the summary

If a check fails, fix it before reporting. If it cannot be fixed, say so clearly; never claim a check passed
when it did not run.

## 10. Things you must never do

- Never push to `main`, force-push, or delete branches without being asked.
- Never disable a test, lint rule or RLS policy to make something pass.
- Never add tracking, ads or third-party scripts beyond those listed in section 3.
- Never use AI as the source of a fact; AI may only help with wording. Never invent species facts. Names and safety flags come from `content/species.json`; anything else the AI says
  must pass the rules in `docs/ai-safety.md`.
- Never build features marked "Won't (pilot)" in `docs/prd.md` unless asked.
- Never show children a padlock, paywall or "locked" screen. Unbuilt subjects are shown to parents as
  "coming soon"; children see only what works.
