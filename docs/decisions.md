# Decision log

One line per product or technical decision: date, decision, reason. Newest first.

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-11-28 | AI settings use provider-neutral names (`AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`); default is Gemini via its OpenAI-compatible endpoint | Can switch AI provider later by changing settings, not code |
| 2026-11-28 | TypeScript 5.9 and ESLint 9, not the newest TypeScript 7 and ESLint 10 | The versions Next.js 16 and its lint rules support today; avoids build breakage |
| 2026-11-28 | Vitest for unit tests | Fast, free, no extra setup; named in the build plan |
| 2026-11-28 | Lint rule bans `console.log` (only `console.warn` and `console.error` allowed) | Stops child content leaking into logs by accident |
| 2026-11-28 | Pilot domain is nature only | Highest score on daily observation, real-world action and safety (see PRD, Prioritisation) |
| 2026-11-28 | Pilot segment is children 6 to 11 of urban working parents in Pune | Sharpest pain and easiest to reach (see PRD, Prioritisation) |
| 2026-11-28 | Web app on free tiers only | Zero budget; no install needed for families |
| 2026-11-28 | AI answers validated by a server-side safety filter, not only the prompt | Child safety and parent trust come first |
