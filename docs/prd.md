# PRD: Curiosity Lab, Phase 1 web MVP

| Field | Value |
| --- | --- |
| Product | Curiosity Lab (working name) |
| Owner | Ayantika Pyne (Product) |
| Status | Draft v1 |
| Last updated | 2026-11-28 |
| Related | `docs/brief.md` (problem), `docs/build-plan.md` (build order), `docs/ai-safety.md` (AI rules) |

## 1. Summary

Curiosity Lab is a mobile-first web app, installable on phones as an app (one codebase: web, PWA, and later store
apps), that turns a child's everyday observations into fun, structured, real-world learning. Phase 1 is nature
first, for children aged 6 to 11 in Pune, with a 2-minute daily touchpoint for their working parents. More
subjects are shown as "coming soon" and added after the pilot. The goal of Phase 1 is to learn whether the daily habit forms and whether parents engage,
measured with real families.

## 2. Problem

See `docs/brief.md`. In short: children's questions about the world around them go unanswered because working
parents lack time and knowledge, and existing tools stop at naming things or feel like schoolwork.

## 3. Goals and non-goals

**Goals (Phase 1)**
1. Children complete real-world nature missions as a habit (north star: 3+ per active child per week).
2. Parents stay involved in about 2 minutes a day through the Evening Card.
3. Every AI answer a child sees is age-appropriate and safe.
4. Collect enough usage and feedback to judge product-market fit signals.

**Non-goals (Phase 1)**
- Live subjects other than Nature Discovery (other subjects appear only as "coming soon" tiles for parents).
- Children under 6 (ages 3 to 6 are a Phase 2 product) or over 11, schools and teachers.
- Payments, leaderboards, social features.
- Store apps (Google Play is Phase 1.5 after the pilot; Apple App Store later). The installable web app (PWA) is
  in scope now.
- A full knowledge graph (a curated species list is enough for now).

## 4. Users

| User | Description | Main need |
| --- | --- | --- |
| Child (primary user) | Aged 6 to 11, uses a parent's phone with light help | Get answers when curious, have fun, go outside |
| Parent (decision-maker) | Dual-income, urban Pune, 2 to 15 minutes a day | Stay involved without being an expert; trust the app is safe |

**Persona:** Riya, 8, Pune apartment with a balcony garden and a society park; both parents work in IT.

## 5. User stories and acceptance criteria

### Epic A: Onboarding and trust

**A1. As a parent, I want to sign up and understand what data is stored, so that I can trust the app.**
- Parent signs up with email (magic link).
- A consent screen explains, in plain language, what is stored and why; consent is saved with a timestamp.
- No child data can be created before consent is recorded.

**A2. As a parent, I want to create a profile for my child, so that the experience fits their age.**
- Fields: nickname, age band (6 to 8 or 9 to 11), avatar, city. No full name, birth date or school.
- A parent can only see and edit their own child's data.

### Epic B: Daily Nature Spark

**B1. As a child, I want a new short nature story each day, so that I have something fun to discover.**
- The Today screen shows one Spark per day (title, 60 to 90 second story, read aloud by the browser).
- The Spark ends with one real-world mission ("Find a leaf with holes. Who ate it?").

**B2. As a child, I want to tell the app I found it, so that I feel proud of my discovery.**
- An "I found it" button lets the child add a photo (of the thing, not people) or a short description.
- The find is saved and shown as a find card.

### Epic C: Ask Anything

**C1. As a child, I want to ask about something I see using a photo, my voice or typing, so that my question gets answered right away.**
- Accepts a photo (JPEG or PNG under 4 MB), voice (browser speech-to-text) or text.
- The answer card shows: name (if confident), 2 to 4 simple sentences, one fun fact, one question back, and a
  safety note when needed. The answer can be read aloud.
- If not confident, the app says "I'm not sure" and asks a helpful question instead of guessing.
- All rules and tests in `docs/ai-safety.md` pass.

**C2. As a parent, I want questions limited per day, so that screen time stays short.**
- Default limit: 30 questions per child per day, then a friendly "come back tomorrow" message.

### Epic D: My Nature Map

**D1. As a child, I want to see everything I have found, so that I can watch my collection grow.**
- A grid of find cards, newest first.
- Finds that are related (for example, bee and hibiscus) are shown as connected, using `content/species.json`.

### Epic E: Parent Evening Card

**E1. As a parent, I want a 2-minute summary of what my child discovered today, so that I can talk about it at dinner.**
- Shows today's finds and questions, a 2-line answer for the parent, and one conversation starter.
- Available as a page in the parent space and as an optional daily email.

**E2. As a parent, I want to tell the app we talked about it, or flag a wrong answer, so that the product improves.**
- "We talked about it" and "This answer seemed wrong" buttons record events.
- Flagged answers are reviewed by the product owner within 48 hours.

### Epic F: Settings and privacy

**F1. As a parent, I want to delete my child's data, so that I stay in control.**
- Deletion removes all of the child's rows and files, and cannot be undone.

### Epic G: Play (gamified, real-world rewards)

**G1. As a child, I want my exploring to feel like a game, so that I want to go outside again tomorrow.**
- Pip, a friendly guide character, greets the child and celebrates finds.
- Explorer badges are earned only by completing real-world missions (for example "Leaf Detective",
  "Bird Listener"). Badges not yet earned show a hint, never a lock or a penalty.
- A gentle weekly view shows days explored this week. Missing a day never removes anything.
- No points, scores, leaderboards, comparisons, timers or "wrong answer" screens (CLAUDE.md principle 2).
- Animation is light, CSS-only, and switched off for children whose phone asks for reduced motion.

### Epic H: Installable app (PWA)

**H1. As a parent, I want Curiosity Lab as an app on my phone, so that my child can open it in one tap.**
- Chrome on Android offers "Install app" / "Add to Home screen"; iPhone Safari supports "Add to Home Screen".
- Opens full screen with the Curiosity Lab name, icon and splash colour; no browser bar.
- Today's Spark (text and mission) is readable when the connection drops; actions that need the internet say so
  kindly.
- A gentle "Install the app" tip appears on the parent page, never on kid screens, and can be dismissed.

### Epic I: Explore subjects (coming soon)

**I1. As a parent, I want to see what else my child will be able to learn, so that I know the app will grow.**
- An Explore page shows subject tiles: Nature Discovery (live) and the proposed subjects (coming soon).
- Parents can tap "Notify me" on a coming-soon subject; the count per subject is our demand signal
  (anonymous in analytics; one row per parent and subject in the database, with RLS).
- Children see only live subjects. No padlocks, no paywall look; at most Pip says "I'm getting this ready!".

### Subjects for ages 6 to 11 (proposed, owner to confirm)

Every subject uses the same loop: Pip sparks, the child does something real, the parent hears about it.

| Subject | Example missions | Status |
| --- | --- | --- |
| Nature Discovery | Leaf Detectives, Ant Highways, Night Sounds | Live |
| Nature Maths | Estimate then count leaves; petal patterns; measure with your hand span; tally birds into a chart | After pilot, round 1 |
| Think Like a Scientist | Predict, test, observe: ice in sun or shade, seed sprouting, shadow tracking | After pilot, round 1 |
| Earth Care Habits | 7-day quests: water a plant, save water, sort wet and dry waste; parent taps "We did it" | Round 2 |
| Build & Invent | Imagine, make, test, improve: plant shade, paper boat, bottle feeder (grown-up for scissors) | Round 3 |
| Create | Leaf rubbing, nature mandala, stone painting | Round 3 |
| Words & Stories | Describing words, a story about the ant, Marathi and Hindi names | Phase 2, with local languages |
| Feelings & Kindness | Pip's feelings, kindness missions | Later, designed with a child psychologist; feelings not stored by default |

**Proposed delivery:** a weekly rhythm in the same Today screen (Mon Discover, Tue Maths, Wed Scientist, Thu Build,
Fri Earth Care, Sat Create, Sun family story), so sessions stay about 5 minutes and novelty supports retention.

## 6. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Privacy | Only nickname, age band, avatar and city stored for a child; photo location data removed; no face photos; no public sharing |
| Security | Secrets only in environment variables; Row Level Security on every table; all inputs validated |
| Safety | Server-side filter on every AI answer, per `docs/ai-safety.md` |
| Performance | Today and Ask screens load in under 3 seconds on a mid-range Android phone on 4G |
| Accessibility | Tap targets at least 44 px, readable contrast, works with screen readers; Lighthouse 90+ |
| Device | Mobile-first at 360 px width; works in any browser and installs as an app (PWA); kid screens stay phone-sized on tablets and laptops, parent screens may use a wider layout |
| Cost | Free tiers only (Vercel, Supabase, Gemini API, PostHog, a free email service) |

## 7. Success metrics

**North star:** real-world missions completed per week (tracked per active child; target 3+).

| Type | Metric | Pilot target |
| --- | --- | --- |
| Leading | Spark completion rate | 70% |
| Leading | Mission completion rate | 50% |
| Leading | Questions per active child per week | 3+ |
| Leading | Evening Card "we talked" rate | 35% |
| Leading | Day-7 child retention | 45% |
| Lagging | Day-30 child retention | 25% |
| Lagging | Self-initiated sessions | 40% |
| Lagging | Sean Ellis PMF score ("very disappointed") | 40% |
| Lagging | Parent confidence uplift (1 to 5 scale) | +1 point |
| Guardrail | In-app time per child per day | Under 15 minutes |
| Guardrail | Unsafe or wrong AI answers flagged | Each reviewed; trend to zero |

Not success metrics: sign-ups, page views, species count, time in app, badges earned (badges are a play feature, not a goal).

## 8. Analytics events

`spark_opened`, `spark_completed`, `mission_found`, `question_asked`, `wonder_answered`, `card_viewed`,
`card_talked`, `answer_flagged`, `ai_fallback`. Anonymous IDs only; never send child content.

## 9. Release plan

| Phase | What | Gate to move on |
| --- | --- | --- |
| 0 | 2-week WhatsApp pilot, no code, 10 to 15 families | 50% of children complete missions on 4+ days a week; 50% of parents use the card twice a week |
| 1 | Web MVP built in 7 sessions (`docs/build-plan.md`) | All acceptance criteria met; definition of done in `CLAUDE.md` passes |
| 2 | 50 to 100 families, PMF survey, parent interviews | Day-30 retention 25%+ and PMF score 40%+ |

### Phase 2 product roadmap (after the pilot)

Ideas captured from the product owner; to be prioritised with pilot data.

| Theme | Ideas |
| --- | --- |
| Local languages | Marathi and Hindi screens, stories and read-aloud; local-language voice questions |
| Voice and animation | Voice-enabled, animated Pip (lip-synced talking guide); motion-graphic Spark stories |
| Knowledge base | Re-check every fact against published field guides (book and page per fact, own words, permission for any images) |
| Play | "Who am I?" clue game, seasonal quests (monsoon, winter birds), nature collection cards |
| Curiosity | "Ask Pip" on every Spark and card; a private "My Wonders" journal of the child's own questions |
| Domains | Body, weather, space, money |
| Ages 3 to 6 | Audio-first, picture-first, parent-led version; shorter stories; Ask Pip through the parent only |
| Store apps | Google Play (Phase 1.5, one-time fee approved), then Apple App Store; native reminders and voice |

## 10. Risks and open questions

| Risk | Mitigation |
| --- | --- |
| Parents ignore the Evening Card | Tested in Phase 0 before building; keep it under 2 minutes |
| More screen time instead of less | Every Spark ends offline; question limit; time guardrail |
| Wrong or unsafe AI answer | Curated species list, server-side filter, parent flag, 48-hour review |
| Children's data | Parent consent, minimal data, real deletion; check India's DPDP rules for children |
| Free-tier limits | Rate limits per child; monitor usage weekly |
| Store rules for children's apps | Google Play Families and Apple Kids Category limit trackers, links and data; keep analytics privacy-safe; start with Google Play |
| Too many subjects dilute the product | Every subject must use the real-world loop; ship one subject at a time after the pilot |

**Open questions:** Which age band retains better (6 to 8 or 9 to 11)? English only, or add Hindi and Marathi
audio? Will parents pay once the habit exists, and how much?
