# Content review: species and Sparks

Children must never see a made-up fact (CLAUDE.md section 10). AI may help with wording; it is never the
source of a fact. Every fact carries its source and the person who checked it.

## Three levels

| Level | Meaning | Who sees it |
| --- | --- | --- |
| `draft` | Not checked | Preview links and local development |
| `owner_checked` | Checked by the product owner; sources not yet added | Live app only while `CONTENT_LEVEL=owner_checked` (first test group) |
| `verified` | Every fact has a named source and an expert checker; safety facts have two sources | Everyone |

The live app shows items at or above `CONTENT_LEVEL` (a Vercel setting). If it is not set, production shows
only `verified`. Switch it to `verified` before families beyond the first test group use the app.

Tests refuse any `verified` item that is missing a source, a checker or a date.

## How a fact is stored

```json
{ "text": "Bees carry pollen on their back legs.",
  "sources": [{ "source": "Book or website name", "page_or_url": "p. 42 or https://..." }],
  "checked_by": "Name of the checker", "checked_on": "2026-12-05" }
```

## Round 2: expert check with the spreadsheet

1. Export the list: `node scripts/species-csv.mjs export > species-review.csv`, or use the review Sheet.
2. For each species, the naturalist fills, for every fact: `fact_N_source` and `fact_N_page_or_url`. For risky
   species, both `risk_source_1` and `risk_source_2` (two different sources). Rewrite a fact in plain words if
   it does not match the source; if it cannot be sourced, delete it.
3. When the whole row is right: `status` = `verified`, `checked_by` = name, `checked_on` = date (YYYY-MM-DD).
4. Add new species as new rows (`content/species-template.csv` shows one example).
5. Import: `node scripts/species-csv.mjs import species-review.csv`, then `npm test`. Fix anything the tests flag.

## Reviewing Sparks

Each Spark is one file in `content/sparks/`. The reviewer reads the story aloud (about 60 seconds), then checks:

- Every fact in the story is true for Pune and appears in a related species (or is listed in the Spark's `sources`).
- The mission is safe at home, on a balcony or in a park with a grown-up, and asks only to look, listen, count or draw.
- The wonder question is open and kind.

Then set `review.status` to `verified` with `reviewed_by` and `reviewed_on`. Mark a Spark verified only after the
species it links to are verified.

## Corrections

Every mistake found is fixed, re-checked and recorded in `docs/content-corrections.md`.

The source list shown to parents lives in `content/trusted-sources.json` (page: /how-we-check).

## Trusted sources by subject

Facts are written in our own words; we cite sources and never copy their wording or images.
Check current editions and access before use.

| Subject | Primary sources |
| --- | --- |
| Birds | Salim Ali, *The Book of Indian Birds* (BNHS); Grimmett, Inskipp & Inskipp, *Birds of the Indian Subcontinent*; eBird / Bird Count India for which birds occur in Pune |
| Butterflies and insects | Kehimkar, *The Book of Indian Butterflies* (BNHS); Kunte, *Butterflies of Peninsular India*; Butterflies of India (ifoundbutterflies.org) |
| Plants and trees | Ingalhalikar, *Flowers of Sahyadri*; Flowers of India (flowersofindia.net); Botanical Survey of India checklists |
| Animals and reptiles | Zoological Survey of India; India Biodiversity Portal; Whitaker & Captain, *Snakes of India* |
| Safety (poisonous, stinging, snakes) | National Poisons Information Centre (AIIMS); the national snakebite management protocol. Two sources for every safety fact |
| Maths | NCERT mathematics textbooks (classes 1 to 5); NCF 2023 learning outcomes; NIPUN Bharat numeracy goals |
| Science and experiments | NCERT EVS and Science; Arvind Gupta's low-cost experiments; Vigyan Prasar |
| Earth Care habits | Pune Municipal Corporation waste segregation rules; Swachh Bharat guidelines |
| Feelings and kindness | CASEL framework, adapted with a child psychologist |
| Marathi and Hindi names | Local naturalists and the Maharashtra State Biodiversity Board, checked by a native speaker |

## Review roles

| Role | Checks |
| --- | --- |
| Pune naturalist | Names, facts and local presence of species |
| Primary teacher (EVS, maths) | Age level and curriculum fit; later subjects |
| Safety check | Every risk flag and safety line against two sources; when in doubt, mark it risky |
| Child psychologist (later) | Feelings & Kindness subject, before it is built |

## Review rounds

| Round | Date | What was checked | Result |
| --- | --- | --- | --- |
| 1 | 2026-11-29 | All 112 species and 14 Sparks, by the product owner (AI-drafted content) | `owner_checked`; shown to the first test group |
| 2 | Pending | Book check: each fact checked against a published field guide, with book and page | Not started |

Record each review round in `docs/decisions.md`.
