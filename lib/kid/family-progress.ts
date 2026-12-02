import { puneDate } from "@/lib/content/today";
import { earnedBadges, thisWeek, type Completion } from "@/lib/play/badges";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type ChildProgress = { daysThisWeek: number; badges: number };

/** Days explored this week and badges earned, per child (RLS: the parent's own children only). */
export async function familyProgress(supabase: Supabase, childIds: string[]): Promise<Map<string, ChildProgress>> {
  const result = new Map<string, ChildProgress>();
  if (childIds.length === 0) return result;
  const { data, error } = await supabase
    .from("mission_completions")
    .select("child_id, spark_id, completed_on")
    .in("child_id", childIds);
  if (error) {
    throw new Error("Could not load progress.");
  }
  const today = puneDate(new Date());
  for (const id of childIds) {
    const mine: Completion[] = (data ?? []).filter((r) => r.child_id === id);
    result.set(id, {
      daysThisWeek: thisWeek(today, mine).filter((d) => d.explored).length,
      badges: earnedBadges(mine).length,
    });
  }
  return result;
}
