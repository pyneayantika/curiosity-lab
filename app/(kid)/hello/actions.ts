"use server";

import { redirect } from "next/navigation";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { getActiveChild } from "@/lib/kid/active-child";

/** Marks "Become a Nature Explorer" as done for the active child (also used by "Grown-ups: skip"). */
export async function finishOnboarding() {
  const { supabase, value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }
  if (!child.onboarded_at) {
    // Best effort: if this fails, the journey simply shows again next time.
    await supabase.from("children").update({ onboarded_at: new Date().toISOString() }).eq("id", child.id);
  }
  redirect("/today");
}
