import { z } from "zod";

/** Every content item starts as a draft. Only "reviewed" items reach the live app. */
export const reviewSchema = z.strictObject({
  status: z.enum(["draft", "reviewed"]),
  source: z.string().min(1),
  reviewed_by: z.string().min(1).nullable(),
});

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "ids use lowercase letters, numbers and dashes");

export const speciesSchema = z.strictObject({
  id: slug,
  common_name: z.string().min(1),
  scientific_name: z.string().min(1),
  local_names: z.strictObject({ mr: z.string().min(1).nullable(), hi: z.string().min(1).nullable() }),
  kind: z.enum(["bird", "insect", "minibeast", "reptile", "amphibian", "mammal", "tree", "plant", "fungus"]),
  facts: z.array(z.string().min(1).max(140)).min(1).max(3),
  risk: z.boolean(),
  risk_reason: z.string().min(1).nullable(),
  related: z.array(slug),
  review: reviewSchema,
});

export const sparkSchema = z.strictObject({
  id: slug,
  day: z.number().int().min(1),
  title: z.string().min(1).max(60),
  emoji: z.string().min(1).max(8),
  story: z.array(z.string().min(1)).min(1),
  mission: z.string().min(1).max(160),
  wonder_question: z.string().min(1).max(120),
  related_species: z.array(slug).min(1),
  review: reviewSchema,
});

export type Species = z.infer<typeof speciesSchema>;
export type Spark = z.infer<typeof sparkSchema>;

/** The standard safety line (docs/ai-safety.md). */
export const SAFETY_LINE = "Look, don't touch. Ask a grown-up first.";
