# Content review: species and Sparks

Children must never see a made-up fact (CLAUDE.md section 10). Every species and Spark starts as a
**draft** and reaches the live app only after a person has checked it.

| Where | What children see |
| --- | --- |
| Live app (Vercel production) | Only items marked `reviewed` |
| Preview links and local development | Drafts too, with a "Draft, not yet checked" label |

## Reviewing species (spreadsheet)

1. Open the review sheet ("Curiosity Lab – species review") or export a fresh one:
   `node scripts/species-csv.mjs export > species-review.csv`
2. For each row, the reviewer checks: name, scientific name, Marathi and Hindi names (leave blank if
   unsure), the three facts, and **risky_to_touch**. When in doubt, mark it risky.
3. When a row is correct, set **reviewed** to `yes`, add **reviewed_by** (name or initials) and the
   **source** (book, website or expert).
4. To add your own species, add rows using the same columns (`content/species-template.csv` shows one
   example). Use lowercase ids with dashes, for example `indian-pond-heron`.
5. Download the sheet as CSV and import it: `node scripts/species-csv.mjs import species-review.csv`,
   then run `npm test`. Tests fail if a link points to a missing species or a banned phrase appears.

## Reviewing Sparks

Each Spark is one file in `content/sparks/`. The reviewer reads the story aloud (about 60 seconds),
then checks:

- Every fact in the story is true for Pune.
- The mission is safe at home, on a balcony or in a park with a grown-up, and asks only to look,
  listen, count or draw.
- The wonder question is open and kind.

When it is correct, change `"status": "draft"` to `"status": "reviewed"` and fill in `"reviewed_by"`.
A Spark should be marked reviewed only after the species it links to are reviewed.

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
| 1 | 2026-11-29 | All 112 species and 14 Sparks, by the product owner (AI-drafted content) | Marked reviewed; live |
| 2 | Pending | Book check: each fact checked against a published field guide, with book and page | Not started |

Record each review round in `docs/decisions.md`.
