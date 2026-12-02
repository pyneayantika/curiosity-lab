# Build plan: Phase 1 web MVP

Build one session at a time, in this order. Each session = one feature branch, one pull request,
tested on the Vercel preview link before merging. Do not start a session until the previous one is merged.

## Session 1: Project setup

**Goal:** an empty app that builds, deploys and passes all checks.
- Next.js + TypeScript (strict) + Tailwind; ESLint; Vitest; scripts `lint`, `typecheck`, `test`, `build`
- `.env.example` with variable names only; `.gitignore` covers `.env*`
- Supabase browser and server clients in `lib/supabase/`
- `docs/decisions.md` created

**Done when:** a "Hello, Curiosity Lab" page is live on the Vercel preview, and all checks pass.

## Session 2: Parent sign-up, consent and child profile

- Parent signs up with email (Supabase Auth, magic link)
- Consent screen: plain-language summary of what is stored and why; consent saved with a timestamp
- Child profile: nickname, age band, avatar, city
- Tables `parents`, `consents`, `children` with RLS

**Done when:** a parent can sign up, consent and create a child; a second test account cannot see the first
account's child (proved by a test or SQL check).

## Session 3: Content and the Today screen

- `content/species.json` with about 100 Pune species (id, common name, local names, short facts, risk flag)
- `content/sparks/` with the first 14 Sparks (title, 60 to 90 second story text, mission, related species)
- Today screen: today's Spark, audio via the browser's text-to-speech, mission card, "I found it" button

**Done when:** a child sees a new Spark each day and can mark the mission as found.

## Session 3.5: Play layer

- Pip, an original guide character (inline SVG, light CSS animation, respects reduced motion)
- Explorer badges defined in `content/badges.json`, earned only from `mission_completions`
- "My Badges" screen: earned badges, and hints for the rest
- Gentle weekly view on Today ("You explored 3 days this week"); nothing is lost for missed days
- Celebration with Pip after "I found it", including any new badge
- No new tables, no new packages, no points or leaderboards

**Done when:** finishing a mission shows Pip celebrating and any new badge, My Badges shows earned and
upcoming badges, and everything works at 360 px with reduced motion respected.

## Session 4: Ask Anything (AI)

- `/api/ask` server route: validation, EXIF stripping, rate limit, prompt, schema check, safety filter
- Ask screen: camera, voice (browser speech-to-text) and text input; answer card with read-aloud
- All test cases in `docs/ai-safety.md` implemented and passing

**Done when:** all AI safety tests pass and answers show correctly on a phone.

## Session 4.5: Installable app (PWA)

- Web app manifest (name, short name, icons, theme colour, start URL `/today`, display standalone)
- A small hand-written service worker: cache the app shell and today's Spark; friendly offline page
- Parent page tip: "Install Curiosity Lab on your phone", dismissible; never shown on kid screens
- No new packages

**Done when:** on an Android phone, Chrome offers "Install app"; the installed app opens full screen with our
icon; today's Spark still shows with the connection off; Lighthouse PWA checks pass.

## Session 4.6: Explore and coming-soon subjects

- `content/subjects.json`: subjects, status (live or coming soon), short description, emoji
- Parent Explore page: tiles, "Notify me" on coming-soon subjects (table `subject_interest` with RLS)
- Kid space shows only live subjects; no padlocks
- Anonymous count of "Notify me" taps per subject (PostHog in Session 7)

**Done when:** a parent sees all subjects and can tap "Notify me"; a child never sees a locked tile; a second
parent cannot see the first parent's choices.

## Session 4.7: Content trust (sources on every fact)

Every fact a child sees must come from a named, authoritative source and be checked by a qualified person.
AI may help with wording, but is never the source of a fact.

- Content format: each fact becomes `{ text, source, page_or_url, checked_by, checked_on }` in
  `content/species.json` and Spark files; safety facts (`risk_reason`, safety missions) need two sources
- Review Sheet and `scripts/species-csv.mjs`: source and checker columns per fact
- Tests that block unverified content: nothing can be `reviewed` unless every fact has a source and a checker;
  risky species need two safety sources
- Parent page "How we check facts": sources, reviewers and how to report a mistake
- Corrections log (`docs/content-corrections.md`): date, what was wrong, fix, who checked
- `docs/content-review.md`: the source list per subject and the round 2 (expert book check) process

**Done when:** every live species and Spark fact shows a source and a checker; tests fail if any reviewed item is
missing one; the parent page explains how facts are checked; round 2 review can be recorded without code changes.

**Outside the code (owner):** recruit a Pune naturalist (round 2 for nature facts) and a primary EVS or maths
teacher (age level and later subjects). Complete round 2 before families beyond the first test group use the app.

## Session 4.8: Design refresh and "Become a Nature Explorer"

- Design system from `docs/design.md`: colour and type tokens, toy buttons, Pip moods, page frames
- Landing page with an interactive sample mystery; restyled parent pages; hand-over moment after adding a child
- Kid onboarding `/hello` (7 steps, first time only, `children.onboarded_at`), warm-up find, Explorer Card
- Today with "tomorrow's mystery" teasers; Explorer Book (badges + field journal); bottom tab bar
- Works on phones and laptops; reduced motion respected; no new packages

**Done when:** a first-time child completes the journey and lands on Today with First Find; every page uses the
new look at 360 px and on a laptop; all checks pass.

## Session 5: Find cards and My Nature Map

- Saving a find (photo optional, species, date) to `finds` with RLS
- My Map: grid of find cards; species linked by relationships from `species.json` shown as connections

**Done when:** a child's finds appear on their map and related finds are linked.

## Session 6: Parent Evening Card

- Parent page showing today's discoveries, a short answer for the parent and one conversation starter
- "We talked about it" button and "This answer seemed wrong" flag
- Optional daily email using a free-tier email service; a shareable link that opens the card

**Done when:** a parent sees today's card in under 2 minutes and both buttons record events.

## Session 7: Analytics, settings and launch checks

- PostHog events (anonymous IDs only): `spark_opened`, `spark_completed`, `mission_found`, `question_asked`,
  `wonder_answered`, `card_viewed`, `card_talked`, `answer_flagged`, `ai_fallback`
- Settings: notification time, delete child data (real deletion), sign out
- Launch checklist: privacy page, error pages, 360 px test on a real Android phone, Lighthouse
  performance and accessibility scores of 90 or above on Today and Ask

**Done when:** all events fire on the preview link, deletion removes rows and files, and the checklist passes.

## After the pilot (proposed order, owner to confirm)

1. Subject round 1: Nature Maths and Think Like a Scientist (content plus a Spark "type"; weekly rhythm on Today)
2. Store app: Google Play via Capacitor (native reminders, voice add-on, Families policy review)
3. Subject round 2: Earth Care Habits (7-day habit quests)
4. Subject round 3: Build & Invent and Create (uses photos from Session 5)
5. Phase 2: Marathi and Hindi, ages 3 to 6, Apple App Store

## After launch

Track the metrics in `docs/prd.md` (north star, leading, lagging, guardrails) weekly. Any change to AI
behaviour goes through the tests in `docs/ai-safety.md` first.
