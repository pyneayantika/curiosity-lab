# Decision log

One line per product or technical decision: date, decision, reason. Newest first.

| Date | Decision | Reason |
| --- | --- | --- |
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
