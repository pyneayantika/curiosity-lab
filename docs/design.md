# Curiosity Lab design specification

Version 1.1 · 2026-12-02 · Status: approved by the owner and implemented (Session 4.8)

This is the product design spec for the Curiosity Lab web app (installable as a phone app). It covers the design
vision, the hook that brings children back, the full onboarding journey, the visual language, the component
library and every page. It follows `CLAUDE.md` (principles, privacy, accessibility) and `docs/prd.md`.

The mood reference shared by the owner (a flat illustration of children discovering something together, soft mint
and teal shapes, a warm orange call to action) guides the feel only. All artwork is original and built around Pip.

---

## 1. Design vision

> **"The screen sparks, the world completes."** Every screen exists to send a child outside, curious, and to
> bring the story back to the family.

| We want children to feel | We want parents to feel |
| --- | --- |
| "I'm a real explorer with a partner (Pip)." | "This is the one screen I'm happy to hand over." |
| "There's a mystery waiting for me today." | "It takes me 2 minutes and I know it's safe." |
| "I found something no one else noticed." | "My child came back with a question for me." |

### Five design principles

1. **Curiosity before content.** Open with a question, a mystery or a clue, never with a lesson.
2. **The reward is outside.** Celebrations happen when a child finds something in the real world, never for time
   on screen. No points, scores, leaderboards, timers, padlocks or "wrong answer" screens.
3. **One clear thing per screen.** Big type, one main button, short words. A 6-year-old can use it with light help.
4. **Calm for parents, playful for children.** Kid screens are colourful and animated; parent screens are quiet,
   text-first and fast.
5. **Built for a ₹8,000 Android phone on slow 4G.** Small pages, inline SVG art, no heavy libraries, motion that
   switches off when the phone asks.

---

## 2. The hook: why children come back

We use the habit loop (trigger, action, reward, investment) with real-world rewards only.

| Stage | What it is in Curiosity Lab | Design element |
| --- | --- | --- |
| **Trigger** | A mystery left open yesterday ("Tomorrow: a creature that glows at night"), plus the parent's evening chat | "Tomorrow's mystery" teaser card; installed app icon; later, a gentle daily reminder |
| **Action** | A 60-second Spark with a clue, read aloud by Pip | Today screen: story, Read to me, Wonder question |
| **Reward** (variable) | Finding the thing outside, Pip's celebration, a surprise fact, a new badge or species card | "I found it!" celebration, badge pop, field-journal entry |
| **Investment** | Explorer Card, field journal, badge collection and week dots that grow over time | Explorer identity, collection screens that fill up and are never taken away |

**The real hook is identity plus mystery.** A child doesn't use an app; they *are* a Nature Explorer with a partner,
Pip, and every day there is a new mystery that can only be solved outside. The onboarding journey (section 3)
exists to create that identity in the first two minutes and to deliver the first real-world win before the child
puts the phone down.

**Aha moment (target):** within 2 minutes of first opening the kid space, the child completes a real-world
warm-up mission and sees their first badge. Everything in onboarding serves this moment.

---

## 3. Onboarding journeys

### 3.1 Parent journey (calm, about 90 seconds)

| Step | Screen | Goal | Key copy |
| --- | --- | --- | --- |
| 1 | Landing page | Understand the promise in 5 seconds | "Turn your child's *why?* into a daily adventure outside." |
| 2 | Sign in | No password, no friction | "We'll email you a link. No password needed." |
| 3 | Check your email | Reassure while waiting | "Tap the link in your email. Tip: open it in the same browser." |
| 4 | Consent | Trust in under 30 seconds | Existing v1 consent text (86 words) |
| 5 | Add your child | Nickname, age group, avatar | "A fun name, not their real full name." |
| 6 | Hand over | Clear moment to give the phone to the child | "Ready! Hand the phone to Mimi and tap below." Button: **Start Mimi's adventure** |

### 3.2 Child journey: "Become a Nature Explorer" (about 2 minutes, first time only)

Shown the first time a child enters the kid space; afterwards children go straight to Today. A small
"Grown-ups: skip" link sits in the corner of every step.

| Step | Screen | What happens | Why it hooks |
| --- | --- | --- | --- |
| 1 | **Wake up Pip** | A pile of leaves wiggles. "Someone is sleeping here… tap the leaves!" Three taps make leaves fly; Pip pops out and yawns. | Agency and surprise in the first 5 seconds |
| 2 | **Meet Pip** | "Oh! Hello, Mimi! I'm Pip, a nature detective. The world outside is full of mysteries. Will you be my partner?" One big button: **Yes! 🙌** | A relationship with a character, not an app |
| 3 | **The Explorer Promise** | Press and hold the big 👍 while Pip reads: "I will look closely. I will ask questions. I will be gentle with living things." A ring fills, then sparkles. | Commitment through a small ritual; sets the safety norm |
| 4 | **Your Explorer Card** | A card slides in: avatar, nickname, "Nature Explorer · Pune · since 2 Dec". A stamp thumps onto it. | Identity: "I am an explorer." Investment that grows later |
| 5 | **Warm-up mission** | "Your first mission: find something **green** near you. Go! I'll wait here." Pip naps (zzz). Button: **I found it!** Then "What was it?" with 3 big picture choices (leaf, plant, something else). | The first real-world win, within 2 minutes |
| 6 | **Celebration** | Leaves burst, Pip cheers, "New badge! 🌱 First Find". First line in the Field Journal: "Day 1 · Found something green". | Variable reward plus the first collection item |
| 7 | **Your first mystery** | "Your first mystery is ready: The Leaf Detectives! Let's solve it together." Button: **Start today's Spark** | Momentum straight into the daily loop; "tomorrow's mystery" teasers then appear after every find |

Rules for the child journey:

- No typing, no reading required: every step is read aloud by Pip on tap (🔊), with big picture buttons.
- No timers or "hurry". Pip waits as long as needed.
- The warm-up find counts as a real mission and earns the real First Find badge (no fake rewards).
- Every step works offline except saving the warm-up find, which retries kindly.
- Completion is remembered per child, so siblings each get their own first adventure.

### 3.3 Every day after (about 5 minutes)

Today → Pip greets ("Ready for today's mystery?") → Spark (story, Read to me, Wonder) → mission → go outside →
**I found it!** → celebration → tomorrow's mystery teaser → done. The bottom tab bar gives Ask, Badges and Explore.

---

## 4. Information architecture

```
Public
  /                    Landing page (with interactive sample Spark)
  /how-we-check        How we check facts
  /privacy             Privacy in plain words (pilot readiness)
  /offline.html        Offline page (service worker)

Parent space (calm)
  /sign-in             Email link sign-in, "check your email" state
  /consent             Consent
  /child/new           Add your child
  /parent              Your family (start a child's adventure, install tip, links)
  /parent/explore      Subjects: Nature live, others "coming soon" + Notify me   (Session 4.6)
  /parent/evening      Evening Card                                             (Session 6)
  /parent/settings     Settings, delete child data, sign out                    (Session 7)

Kid space (playful, bottom tab bar)
  /hello               Become a Nature Explorer (first time only)               (NEW)
  /today               Today's Spark                     tab: 🧭 Today
  /ask                 Ask Pip                           tab: 💬 Ask
  /badges              Explorer Book: badges + journal   tab: 🏅 Badges
  /map                 My Nature Map                     tab: 🗺️ Map             (Session 5)
```

Pages marked with a session are designed here but built in that session, with their real data. We never ship
screens that pretend to work.

---

## 5. Visual language

### 5.1 Colour tokens

Inspired by the reference's mint and teal with a warm orange call to action, tuned for contrast (WCAG AA).

| Token | Hex | Use |
| --- | --- | --- |
| `mint-50` | `#ECFDF5` | Page background (kid space) |
| `mint-100` | `#D1FAE5` | Soft panels, blobs |
| `teal-300` | `#5EEAD4` | Decorative shapes, wave dividers (never text) |
| `forest-900` | `#14532D` | Headings, primary text on light backgrounds |
| `leaf-600` | `#16A34A` | Pip, success, progress |
| `sunset-700` | `#C2410C` | Primary call to action (white text 5.2:1) |
| `sunset-100` | `#FFEDD5` | Safety notes background (text `#9A3412`) |
| `sky-100` / `sky-900` | `#E0F2FE` / `#0C4A6E` | Wonder questions |
| `sun-100` / `sun-900` | `#FEF3C7` / `#78350F` | Badges, celebrations |
| `ink-900` | `#0F172A` | Body text |
| `slate-600` | `#475569` | Secondary text (on white only) |

Rules: one orange button per screen (the main action). Green means "living things and progress". Orange-on-cream
is reserved for safety. Never colour alone to carry meaning.

### 5.2 Typography

| Role | Font | Size (kid / parent) | Weight |
| --- | --- | --- | --- |
| Display (hero, celebrations) | **Baloo 2** | 36–44 px / 32–40 px | 800 |
| Headings | **Baloo 2** | 28 px / 24 px | 700 |
| Body | **Nunito** | 20 px / 17 px | 400, 700 |
| Small | Nunito | 16 px / 15 px | 600 |

Baloo 2 is rounded and friendly, and it supports **Devanagari**, so Marathi and Hindi (Phase 2) will look right
without a font change. Fonts are self-hosted at build time with `next/font` (no third-party requests at runtime),
two weights each, `display: swap`.

### 5.3 Shape, depth and texture

- Corners: cards 20 px, hero panels 28 px, buttons fully rounded (pill).
- "Toy" buttons: a solid 4 px darker shadow under the button; on press, the button moves down 4 px. Feels
  tappable and physical.
- Organic blobs and wave dividers (inline SVG, teal and mint) behind heroes, like the reference.
- Leaf and dot patterns as light background texture (SVG, under 1 KB).

### 5.4 Illustration and Pip

- Flat, rounded, two-tone style. No outlines, soft shadows only.
- **Pip** (existing character) gets five moods: hello (wave), curious (head tilt + magnifier), thinking (eyes up),
  celebrate (wings up + sparkles), sleepy (zzz). All inline SVG.
- Scenes: leaf pile, balcony with pots, park tree, night sky. Children appear only from behind or as simple
  shapes, never realistic faces (we never ask for photos of people, and the art models that).

### 5.5 Motion

| Moment | Motion | Duration |
| --- | --- | --- |
| Screen change | Fade and slide up 8 px | 200 ms ease-out |
| Button press | Move down 4 px | 80 ms |
| Reward (badge, find) | Pop in with a small overshoot, leaf burst | 450 ms, plays 1 time |
| Pip idle | Gentle bob | 3 loops, then still |
| Waiting (Pip thinking) | Dots pulse | until done |

Every animation is wrapped in `prefers-reduced-motion: no-preference`; with reduced motion, everything appears
instantly. Nothing loops forever.

### 5.6 Sound (Phase 2)

Short, optional sounds (leaf rustle, chime on a find) are designed for later, off by default and controlled by
the parent. Read to me (voice) stays as it is.

---

## 6. Layout: phone, tablet, laptop

| Space | 360 px phone (design first) | Tablet and laptop |
| --- | --- | --- |
| Kid | Single column, bottom tab bar fixed with safe-area padding, content max 28 rem | Same column centred on a mint "nature" background with decorative blobs; tab bar stays under the column |
| Parent | Single column, max 40 rem | Family page uses two columns (children on the left, links and tips on the right) |
| Landing | Stacked sections | Two-column hero (text left, illustration right), three-column "how it works" |

Tap targets at least 48 px in the kid space and 44 px in the parent space. Side padding 16 px on phones.

---

## 7. Component library

| Component | Description | States |
| --- | --- | --- |
| `Button` (primary, secondary, ghost) | Pill, toy shadow; primary is `sunset-700` | default, pressed, pending ("Saving…"), disabled |
| `PipSays` | Pip (any mood) plus speech bubble; 🔊 reads the bubble aloud | idle, speaking |
| `StepDots` | Onboarding progress (filled leaves, not numbers) | current, done |
| `HoldToPromise` | Press-and-hold button with a filling ring | idle, holding, done; keyboard: hold Space/Enter |
| `ExplorerCard` | Avatar, nickname, "Nature Explorer · Pune · since …", stamp | new (stamp animation), saved |
| `PictureChoice` | 2–3 large picture buttons (radio group) | unselected, selected |
| `SparkCard` | Title, emoji, story, Read to me | loading, ready, offline (saved copy) |
| `MissionCard` | Mission, safety line when needed, I found it | ready, saving, found, offline |
| `Celebration` | Pip celebrate, burst, new badges | with and without new badge |
| `MysteryTeaser` | "Tomorrow's mystery" card with a hint emoji | shown after a find |
| `BadgeTile` | Earned (colour) or hint (❓), never a padlock | earned, not yet |
| `WeekDots` | Seven leaf dots, Monday to Sunday | explored, empty, today |
| `KidTabBar` | Bottom tabs: Today, Ask, Badges (Map later) | active, inactive |
| `ParentHeader` | Small logo, title, back link | — |
| `OfflineNote` | Calm offline banner | online (hidden), offline |
| `EmptyState` | Pip plus one sentence plus one action | — |
| `ErrorState` | Pip sleepy, "Oops, let's try again", Try again | — |

---

## 8. Page specifications

Every page has a loading state (Pip thinking), an empty state (Pip plus one action) and an error state (kind words,
Try again), and works at 360 px.

### 8.1 Landing page `/` (public)

**Goal:** a parent understands the promise in 5 seconds and starts in one tap.

| Section | Content |
| --- | --- |
| Top bar | Pip logo + "Curiosity Lab"; links: How it works · How we check facts; button **Sign in** |
| Hero | Headline: "Turn your child's *why?* into a daily adventure outside." Sub: "5 playful minutes with Pip, then the real discovery happens outdoors. For curious kids aged 6 to 11 in Pune." Primary: **Start free**. Secondary: **Try a mystery ↓**. Illustration: Pip and two children (seen from behind) looking at a leaf through a magnifier on a balcony, on teal blobs |
| How it works | 3 steps with icons: 🔊 "Pip tells a 1-minute mystery" → 🧭 "Your child solves it outside" → 💬 "You talk about it at dinner (2 minutes)" |
| Try a mystery (interactive) | A leaf with holes: "Who ate this leaf? Tap to find a clue." Tap → clue appears (caterpillar hiding under the leaf), then the mission. Uses Spark 1 only if it is allowed by `CONTENT_LEVEL`; otherwise hidden |
| Why parents trust us | Four cards: Screen-light (5 min a day) · Safe answers (checked by our own safety rules) · Private (nickname only, no photos of people) · Real facts (sources and expert checks, link to How we check facts) |
| What children collect | Row of badges and an Explorer Card preview |
| Final call | "Start your child's first adventure today." **Start free** |
| Footer | How we check facts · Privacy · Contact |

### 8.2 Sign in `/sign-in` and check your email

Calm card on mint. Email field, **Send me a sign-in link**. After sending: Pip with an envelope, "Check your email",
tip about opening the link in the same browser, "Didn't get it? Wait a minute and try again".
Error: "That link did not work or has expired. Please ask for a new one."

### 8.3 Consent `/consent`

Existing approved v1 text, restyled: short sections with small icons (🧒 We keep, 🚫 We never keep, 🤖 AI,
🔐 Your control), the Full details expander, one checkbox, **I agree**.

### 8.4 Add your child `/child/new`

Nickname (hint: "A fun name, not their real full name"), age group as two big pills, avatar picker as a 5×2 grid
of large emoji tiles, City: Pune. **Save**. Errors under each field.

### 8.5 Your family `/parent`

Each child as a card: avatar, nickname, age group, this week's leaf dots and badge count, button
**Start Mimi's adventure** (first time) or **Start Mimi's Spark**. Then: Add another child, install tip,
How we check facts, Sign out. Desktop: two columns.

### 8.6 Become a Nature Explorer `/hello` (NEW, kid)

Seven steps from section 3.2, one per screen, StepDots at the top, Pip centred, one big action at the bottom.
Background: mint with a soft leaf pattern. Every Pip line has a 🔊 button. "Grown-ups: skip" goes to Today.

### 8.7 Today `/today` (kid)

Header: avatar + "Hi, Mimi!" and WeekDots. PipSays greeting. SparkCard. Wonder card (sky). MissionCard with safety
line when needed. After a find: Celebration, then MysteryTeaser. Bottom tab bar.

### 8.8 Ask Pip `/ask` (kid)

PipSays "What did you notice?". Big **📷 Take a photo** (with the "plants and animals only, no people" note),
**🎤 Speak**, a text box, **Ask Pip**. Thinking state: Pip thinking with dots. Answer card: name, answer, fun fact,
safety note, wonder question, Try this, Read to me. Limit and busy states use Pip sleepy.

### 8.9 Explorer Book `/badges` (kid)

Explorer Card at the top, then badges (earned first, hints for the rest), then the Field Journal (one line per find:
date, Spark, emoji). Empty: "Your book is waiting for its first find!"

### 8.10 How we check facts `/how-we-check` and Privacy `/privacy` (public)

Text-first, parent style. Existing content, restyled with the same header and footer as the landing page.

### 8.11 Designed now, built in later sessions

- **Explore** (`/parent/explore`, Session 4.6): subject tiles, Nature "Live", others "Coming soon" with
  **Notify me**. Children never see these tiles.
- **Evening Card** (`/parent/evening`, Session 6): today's finds, a 2-line answer for the parent, one conversation
  starter, **We talked about it**, **This seems wrong**.
- **Settings** (`/parent/settings`, Session 7): notification time, delete child data (type the nickname to
  confirm), sign out.
- **My Nature Map** (`/map`, Session 5): find cards on a soft illustrated map, related species joined by dotted
  lines.

---

## 9. Voice and copy

| Kid space | Parent space |
| --- | --- |
| Pip speaks in short, warm sentences: "Ooh! Look closer…" | Calm, direct, no exclamation marks |
| Questions over instructions: "Can you find…?" | Lead with the benefit, then the action |
| Celebrate effort and noticing, never "correct" | Explain privacy in one line, link to more |
| Never: wrong, fail, lose, hurry, score | Never: guilt, streak pressure, fear |

---

## 10. Accessibility and performance budgets

- WCAG 2.1 AA contrast; every interactive element has a visible focus ring; all art decorative (`aria-hidden`) with
  meaning carried by text.
- Screen readers: Pip's lines are real text; onboarding steps announce "Step 3 of 7".
- Hold-to-promise also works by keyboard and has a tap alternative for children who cannot hold.
- Budgets on a mid-range Android over 4G: Largest Contentful Paint under 2.5 s, page JavaScript under 150 KB,
  each illustration under 6 KB, Lighthouse performance and accessibility 90 or above (Today, Ask, Landing).

---

## 11. Measuring the journey (anonymous events, PostHog in Session 7)

`onboarding_started`, `pip_woken`, `promise_made`, `explorer_card_shown`, `warmup_found`, `onboarding_done`,
`mystery_teaser_seen`. Funnel goal: 80% of children who start onboarding reach `warmup_found`.
Event names and anonymous ids only, never child content.

---

## 12. Decisions for the owner

1. Approve the hook: Explorer identity plus a daily mystery, with the 7-step "Become a Nature Explorer" journey.
2. Approve the visual language: mint and teal, sunset-orange main buttons, Baloo 2 and Nunito, toy buttons.
3. "Tomorrow's mystery" teaser after each find: approve, and the Spark team writes a one-line teaser per Spark.
4. Warm-up mission counts as a real find and earns First Find (recommended).
