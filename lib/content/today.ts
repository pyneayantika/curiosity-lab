import { findSpecies } from "./species";
import type { Spark } from "./schema";

const PUNE_TIME_ZONE = "Asia/Kolkata";

/** Calendar date (YYYY-MM-DD) in Pune for a given moment. */
export function puneDate(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PUNE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

/** Whole days between two YYYY-MM-DD dates. */
export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.floor(ms / 86_400_000);
}

export type TodaySpark = {
  spark: Spark;
  /** 1 on the child's first day. */
  dayNumber: number;
  /** True once the child has seen every Spark and we have started again. */
  repeating: boolean;
};

/**
 * Each child starts at the first Spark on the day their profile was made,
 * then gets the next one each day (Pune time). After the last, we start again.
 */
export function pickTodaySpark(
  sparks: readonly Spark[],
  childCreatedAt: Date,
  now: Date,
): TodaySpark | null {
  if (sparks.length === 0) {
    return null;
  }
  const elapsed = Math.max(0, daysBetween(puneDate(childCreatedAt), puneDate(now)));
  const spark = sparks[elapsed % sparks.length];
  if (!spark) {
    return null;
  }
  return { spark, dayNumber: elapsed + 1, repeating: elapsed >= sparks.length };
}

/** True when any species in this Spark is flagged as risky in species.json. */
export function needsSafetyLine(spark: Spark): boolean {
  return spark.related_species.some((id) => findSpecies(id)?.risk === true);
}
