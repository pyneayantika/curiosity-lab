# Decision log

One line per product or technical decision: date, decision, reason. Newest first.

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-02 | Design spec v1.1 approved and implemented: mint and teal, sunset-orange main buttons, Baloo 2 + Nunito (self-hosted), toy buttons, Pip in five moods, bottom tab bar | Child-friendly, consistent look on phone and laptop; Baloo 2 also supports Devanagari for Phase 2 |
| 2026-12-02 | First-time children go through 'Become a Nature Explorer' (7 steps); completion stored per child as children.onboarded_at | Creates explorer identity and a real-world win within 2 minutes; siblings each get their own |
| 2026-12-02 | The warm-up find is a real mission completion and earns First Find, but does not count towards Spark-based badges | No fake rewards; keeps Seven Discoveries and Nature Champion about daily Sparks |
| 2026-12-02 | Each Spark has a one-line 'tomorrow's mystery' teaser, written only from facts already in the next Spark | Curiosity hook to return tomorrow without adding unchecked facts |
| 2026-12-02 | Onboarding step 7 teases today's first Spark instead of a sky secret | The child's first Spark starts the same day, so momentum goes straight into the daily loop |
| 2026-12-01 | Content has three levels: draft, owner_checked, verified; the live app shows what CONTENT_LEVEL allows and fails safe to verified | Lets the first test group use owner-checked content now while making 'experts before wider families' enforceable in code |
| 2026-12-01 | All current content moved from 'reviewed' to owner_checked; no sources were filled in by AI | Sources must come from real books and experts in round 2, never invented |
| 2026-12-01 | Parent page 'How we check facts' shows the source list and honest progress numbers | Trust comes from transparency, including what is not yet expert-checked |
| 2026-12-01 | Add Session 4.7 Content trust: every fact carries a named source and a checker; AI is never the source of a fact; safety facts need two sources | Owner requires authentic, correct content; parents trust traceable facts and quick corrections |
| 2026-12-01 | Round 2 expert review (Pune naturalist, primary teacher) must be done before families beyond the first test group use the app | AI-drafted content is acceptable only for the owner's own testing |
| 2026-12-01 | Installed app opens at `/launch`: Today if a child is already picked, otherwise the parent page | Children go straight to their Spark; parents land where they choose a child |
| 2026-12-01 | Offline: only the Today page is saved on the phone, and it is deleted when a parent signs out; nothing else with child data is saved | Today's Spark works on a weak connection without keeping child data on the device after sign-out |
| 2026-12-01 | App icon is Pip on a soft green background, with a maskable version for Android | Recognisable on the home screen; no outside image assets |
| 2026-12-01 | Install tip only on the parent page, dismissible ("Not now" remembered on that phone) | Parents decide; children are never prompted |
| 2026-12-01 | One codebase for web and mobile: installable PWA now, Google Play app (Capacitor) after the pilot, Apple App Store later | Gives families an app icon for free now; pay store fees only once the habit is proven |
| 2026-12-01 | Owner approved the one-time Google Play developer fee when we reach the store step | Needed to publish on Google Play |
| 2026-12-01 | Build the PWA before the Explore screen | Owner priority: app-like experience first |
| 2026-12-01 | Stay with ages 6 to 11 for the pilot; ages 3 to 6 move to the Phase 2 roadmap | Keep focus; the younger group needs an audio-first, parent-led design |
| 2026-12-01 | Add more subjects through the same real-world loop, shown to parents as "coming soon" with "Notify me"; children never see locked tiles | Product grows without diluting it; Notify me taps measure demand; no frustration for children |
| 2026-12-01 | Subject list, weekly rhythm and order are proposed, not yet confirmed by the owner | Owner to confirm before any subject is built |
| 2026-11-30 | App server runs in Vercel's Mumbai region (bom1), next to the Supabase database (ap-south-1) | Each page makes several database calls; Washington-to-Mumbai round trips made buttons feel stuck |
| 2026-11-29 | AI is called through a small built-in OpenAI-compatible client reading `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY` | Switch provider without code changes; no new package |
| 2026-11-29 | Photo metadata (EXIF, GPS, XMP, text chunks) removed on the server by our own tested code; the phone also shrinks photos to 1024 px JPEG | Child location never leaves the server; fast on 4G; no new package |
| 2026-11-29 | Personal and health questions are redirected to a grown-up before any AI call; personal questions are not stored | Safer and saves AI quota; no personal data reaches the AI or the journal |
| 2026-11-29 | Names shown always come from species.json; an "identified" answer naming a species not in our list becomes the fallback | Never invent species names (CLAUDE.md section 10) |
| 2026-11-29 | Safety line is added when the species is risky, the AI gave any safety note, or the child's question is about berries, mushrooms, snakes, stings, bites, poison or eating; snakes also get "Move away slowly and tell a grown-up." | Enforced by the server, not just the prompt |
| 2026-11-29 | Question journal (`questions` table) stores text and the checked answer, never photos; 30 per child per Pune day enforced by app and database | Evening Card needs it; protects the free AI quota even if the app has a bug |
| 2026-11-29 | AI provider terms (free-tier data use, under-18 services) to be confirmed by the owner before a real key is added | docs/ai-safety.md section 7; children's data |
| 2026-11-29 | Pip is an original leaf-green bird with a sprout, drawn in code; animations are CSS-only and turn off when the phone asks for reduced motion | Playful on low-end phones and slow 4G, accessible, no new packages |
| 2026-11-29 | 10 explorer badges defined in `content/badges.json`, worked out from saved missions (no new table) | Owner can edit badges without code; no extra child data stored; a badge can never be lost |
| 2026-11-29 | Weekly view shows days explored Monday to Sunday (Pune time) with kind words only; missed days are never mentioned | Gentle habit nudge without streak pressure (CLAUDE.md principle 2) |
| 2026-11-29 | The app is gamified, but rewards come only from real-world exploring; never points, scores, leaderboards, penalties or timers (CLAUDE.md principle 2 updated) | Owner wants a playful platform; keeps children outdoors and avoids exam pressure and screen-time traps |
| 2026-11-29 | Add Session 3.5 (play layer: Pip, explorer badges, gentle weekly view) before Session 4 | Makes the pilot feel alive at low cost; no new tables or packages |
| 2026-11-29 | All 112 species and 14 Sparks marked reviewed by the product owner, with "book check pending" | Unblocks the live app for the pilot; a second round will check facts against published field guides |
| 2026-11-29 | Phase 2 roadmap captured: Marathi and Hindi, voice-enabled animated Pip, motion-graphic stories, book-sourced knowledge base, clue game, seasonal quests | Owner priorities for after the pilot, to be ranked with pilot data |
| 2026-11-28 | Content review gate: species and Sparks start as drafts; the live app shows only reviewed items, previews show drafts with a label | Never show children unchecked facts (CLAUDE.md section 10) while still letting us test the screens |
| 2026-11-28 | Content comes from both an AI draft (112 species, 14 Sparks) and the owner's own list, merged by spreadsheet | Owner chose A + B: fast start, plus trusted local sources |
| 2026-11-28 | Unsure Marathi or Hindi names are left blank rather than guessed | A wrong local name would break trust with families |
| 2026-11-28 | Each child starts at Spark 1 on their first day and gets the next one each day (Pune time); after Spark 14 they repeat with a "coming soon" note | Every child gets the full series in order |
| 2026-11-28 | Parent taps "Start <child>'s Spark" to hand over the phone; only the child's random id is remembered (12 hours) | Shared family phone, no child login, no extra data |
| 2026-11-28 | "I found it" is stored in `mission_completions` (date set by the database in Pune time; one per child per Spark per day) | This is the north-star metric; photos and notes come with finds in Session 5 |
| 2026-11-28 | Read aloud uses the phone's built-in voice at 0.9 speed, only when the child taps | Free, works offline, and no autoplay (CLAUDE.md principle 3) |
| 2026-11-28 | Consent v1: 86 words, one checkbox ("parent or guardian, and I agree"), extra detail behind "Full details" | Readable in under 30 seconds by a busy parent; version saved so we can ask again if wording changes |
| 2026-11-28 | Child data is kept until the parent deletes it (no automatic expiry yet) | Simplest promise for the pilot; owner to confirm, and revisit after legal (DPDP) review |
| 2026-11-28 | "No child before consent" and "one parent cannot see another" are enforced by the database, not only the app | A bug in app code cannot leak or create child data |
| 2026-11-28 | Consent time comes from the database clock and consent records cannot be edited | A trustworthy record of when each parent agreed |
| 2026-11-28 | Nicknames: letters in any language (incl. Devanagari), max 20; numbers and "@" blocked; city fixed to Pune; several children per parent allowed | Stops phone numbers or emails slipping in; fits Pune families and siblings |
| 2026-11-28 | Magic-link email uses a token link (not a browser-bound code) | Links opened inside Gmail or WhatsApp on a phone still work |
| 2026-11-28 | Sign out added now (Settings comes in Session 7) | Needed to test with two parent accounts on one phone |
| 2026-11-28 | AI settings use provider-neutral names (`AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`); default is Gemini via its OpenAI-compatible endpoint | Can switch AI provider later by changing settings, not code |
| 2026-11-28 | TypeScript 5.9 and ESLint 9, not the newest TypeScript 7 and ESLint 10 | The versions Next.js 16 and its lint rules support today; avoids build breakage |
| 2026-11-28 | Vitest for unit tests | Fast, free, no extra setup; named in the build plan |
| 2026-11-28 | Lint rule bans `console.log` (only `console.warn` and `console.error` allowed) | Stops child content leaking into logs by accident |
| 2026-11-28 | Pilot domain is nature only | Highest score on daily observation, real-world action and safety (see PRD, Prioritisation) |
| 2026-11-28 | Pilot segment is children 6 to 11 of urban working parents in Pune | Sharpest pain and easiest to reach (see PRD, Prioritisation) |
| 2026-11-28 | Web app on free tiers only | Zero budget; no install needed for families |
| 2026-11-28 | AI answers validated by a server-side safety filter, not only the prompt | Child safety and parent trust come first |
