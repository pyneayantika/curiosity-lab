"use server";

import { requireConsentedParent } from "@/lib/auth/parent";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { textField, type FormState } from "@/lib/forms";
import { getActiveChild } from "@/lib/kid/active-child";

const UNIQUE_VIOLATION = "23505";

/** "I found it!": saves one completed mission for today. Tapping twice is fine. */
export async function markMissionFound(_prev: FormState, formData: FormData): Promise<FormState> {
  const sparkId = textField(formData, "sparkId");
  if (!sparkId || !ALL_SPARKS.some((spark) => spark.id === sparkId)) {
    return { error: "Oops! Let's try that again." };
  }

  const { supabase } = await requireConsentedParent();
  const child = await getActiveChild(supabase);
  if (!child) {
    return { error: "Ask a grown-up to pick your name first." };
  }

  // The day is set by the database clock (Pune time).
  const { error } = await supabase.from("mission_completions").insert({ child_id: child.id, spark_id: sparkId });
  if (error && error.code !== UNIQUE_VIOLATION) {
    return { error: "Oops! That didn't save. Let's try again." };
  }
  return { done: true };
}
