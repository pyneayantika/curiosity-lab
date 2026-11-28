import { z } from "zod";
import speciesJson from "@/content/species.json";
import { speciesSchema, type Species } from "./schema";

/** The curated species list: the source of truth for names and safety flags (CLAUDE.md section 10). */
export const ALL_SPECIES: readonly Species[] = z.array(speciesSchema).parse(speciesJson);

const byId = new Map(ALL_SPECIES.map((s) => [s.id, s]));

export function findSpecies(id: string): Species | undefined {
  return byId.get(id);
}
