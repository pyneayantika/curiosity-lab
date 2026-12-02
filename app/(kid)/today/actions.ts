"use server";

import { revalidatePath } from "next/cache";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { WARMUP } from "@/lib/content/warmup";
import { puneDate } from "@/lib/content/today";
import { textField, type FormState } from "@/lib/forms";
import { getActiveChild } from "@/lib/kid/active-child";
import { listCompletions } from "@/lib/kid/completions";
import { newlyEarned } from "@/lib/play/badges";

const UNIQUE_VIOLATION = "23505";

/** "I found it!": saves one completed mission for today, then reports any new badge. */
export async function markMissionFound(_prev: FormState, formData: FormData): Promise<FormState> {
  const sparkId = textField(formData, "sparkId");
  if (!sparkId || !(sparkId === WARMUP.id || ALL_SPARKS.some((spark) => spark.id === sparkId))) {
    return { error: "Oops! Let's try that again." };
  }

  const { supabase, value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    return { error: "Ask a grown-up to pick your name first." };
  }

  const before = await listCompletions(supabase, child.id);
  // The day is set by the database clock (Pune time).
  const { error } = await supabase.from("mission_completions").insert({ child_id: child.id, spark_id: sparkId });
  if (error && error.code !== UNIQUE_VIOLATION) {
    return { error: "Oops! That didn't save. Let's try again." };
  }
  // Refresh Today (Pip's message and the week dots) and My Badges.
  revalidatePath("/today");
  revalidatePath("/badges");
  if (error) {
    return { done: true };
  }

  const badges = newlyEarned(before, { spark_id: sparkId, completed_on: puneDate(new Date()) });
  return { done: true, newBadges: badges.map((b) => `${b.emoji} ${b.name}`) };
}
