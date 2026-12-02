import { z } from "zod";
import trustedSourcesJson from "@/content/trusted-sources.json";
import { ALL_SPARKS } from "./sparks";
import { ALL_SPECIES } from "./species";

export const TRUSTED_SOURCES = z
  .array(z.strictObject({ subject: z.string().min(1), sources: z.array(z.string().min(1)).min(1) }))
  .parse(trustedSourcesJson);

/** Honest progress numbers for parents: how much content each level of checking has covered. */
export function trustProgress() {
  const count = (items: readonly { review: { status: string } }[], status: string) =>
    items.filter((i) => i.review.status === status).length;
  return {
    species: { total: ALL_SPECIES.length, verified: count(ALL_SPECIES, "verified"), ownerChecked: count(ALL_SPECIES, "owner_checked") },
    sparks: { total: ALL_SPARKS.length, verified: count(ALL_SPARKS, "verified"), ownerChecked: count(ALL_SPARKS, "owner_checked") },
  };
}
