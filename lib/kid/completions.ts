import type { Completion } from "@/lib/play/badges";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Every "I found it" for one child (Row Level Security limits this to the parent's own child). */
export async function listCompletions(supabase: Supabase, childId: string): Promise<Completion[]> {
  const { data, error } = await supabase
    .from("mission_completions")
    .select("spark_id, completed_on")
    .eq("child_id", childId);
  if (error) {
    throw new Error("Could not load missions.");
  }
  return data ?? [];
}
