import { z } from "zod";

/**
 * Content trust levels (docs/content-review.md):
 * - draft: not checked by anyone; previews only.
 * - owner_checked: checked by the product owner, sources not yet added; first test group only.
 * - verified: every fact has a named source and an expert checker (round 2); everyone.
 */
export const CONTENT_LEVELS = ["draft", "owner_checked", "verified"] as const;
export type ContentLevel = (typeof CONTENT_LEVELS)[number];

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD");
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "ids use lowercase letters, numbers and dashes");

/** Where a fact comes from: a book (with page) or an authoritative website (with address). */
export const sourceSchema = z.strictObject({
  source: z.string().min(3),
  page_or_url: z.string().min(1),
});

/** One fact, with its sources and the person who checked it. AI is never a source. */
export const factSchema = z.strictObject({
  text: z.string().min(1).max(140),
  sources: z.array(sourceSchema),
  checked_by: z.string().min(1).nullable(),
  checked_on: isoDate.nullable(),
});

export const reviewSchema = z.strictObject({
  status: z.enum(CONTENT_LEVELS),
  /** How the item was first written, for example "AI draft" or "Owner's list". */
  origin: z.string().min(1),
  reviewed_by: z.string().min(1).nullable(),
  reviewed_on: isoDate.nullable(),
});

export type Fact = z.infer<typeof factSchema>;
type Review = z.infer<typeof reviewSchema>;

/** Problems that stop an item from being marked verified. Empty means it qualifies. */
export function factProblems(fact: Fact, label: string, minSources: number): string[] {
  const problems: string[] = [];
  if (fact.sources.length < minSources) {
    problems.push(`${label}: needs ${minSources} source${minSources > 1 ? "s" : ""}, has ${fact.sources.length}`);
  }
  if (!fact.checked_by || !fact.checked_on) {
    problems.push(`${label}: needs checked_by and checked_on`);
  }
  return problems;
}

function reviewProblems(review: Review): string[] {
  return review.reviewed_by && review.reviewed_on ? [] : ["review: needs reviewed_by and reviewed_on"];
}

const speciesBase = z.strictObject({
  id: slug,
  common_name: z.string().min(1),
  scientific_name: z.string().min(1),
  local_names: z.strictObject({ mr: z.string().min(1).nullable(), hi: z.string().min(1).nullable() }),
  kind: z.enum(["bird", "insect", "minibeast", "reptile", "amphibian", "mammal", "tree", "plant", "fungus"]),
  facts: z.array(factSchema).min(1).max(3),
  risk: z.boolean(),
  risk_reason: factSchema.nullable(),
  related: z.array(slug),
  review: reviewSchema,
});

/** Safety facts need two sources; every other fact needs one. */
export function speciesVerificationProblems(s: z.infer<typeof speciesBase>): string[] {
  return [
    ...s.facts.flatMap((f, i) => factProblems(f, `fact ${i + 1}`, 1)),
    ...(s.risk_reason ? factProblems(s.risk_reason, "risk reason", 2) : []),
    ...reviewProblems(s.review),
  ];
}

export const speciesSchema = speciesBase.superRefine((s, ctx) => {
  if (s.risk !== (s.risk_reason !== null)) {
    ctx.addIssue({ code: "custom", message: `${s.id}: risky species need a risk reason, and only they may have one` });
  }
  if (s.review.status === "verified") {
    for (const problem of speciesVerificationProblems(s)) {
      ctx.addIssue({ code: "custom", message: `${s.id} is marked verified but ${problem}` });
    }
  }
});

const sparkBase = z.strictObject({
  id: slug,
  day: z.number().int().min(1),
  title: z.string().min(1).max(60),
  emoji: z.string().min(1).max(8),
  story: z.array(z.string().min(1)).min(1),
  mission: z.string().min(1).max(160),
  wonder_question: z.string().min(1).max(120),
  /** One line shown after a find, teasing the next day's Spark. Uses only facts from that Spark. */
  teaser: z.string().min(1).max(90),
  related_species: z.array(slug).min(1),
  /** Sources for facts in the story that are not already in the related species. */
  sources: z.array(sourceSchema),
  review: reviewSchema,
});

export const sparkSchema = sparkBase.superRefine((s, ctx) => {
  if (s.review.status === "verified" && !(s.review.reviewed_by && s.review.reviewed_on)) {
    ctx.addIssue({ code: "custom", message: `${s.id} is marked verified but review needs reviewed_by and reviewed_on` });
  }
});

export type Species = z.infer<typeof speciesSchema>;
export type Spark = z.infer<typeof sparkSchema>;

/** The standard safety line (docs/ai-safety.md). */
export const SAFETY_LINE = "Look, don't touch. Ask a grown-up first.";
