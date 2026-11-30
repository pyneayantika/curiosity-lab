"use server";

import { redirect } from "next/navigation";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { textField } from "@/lib/forms";
import { loadOwnChild, setActiveChildCookie } from "@/lib/kid/active-child";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** Hands the phone to a child: remembers whose turn it is, then opens Today. */
export async function startSpark(formData: FormData) {
  const childId = textField(formData, "childId") ?? "";
  const { value: child } = await requireConsentedParentWith((supabase) => loadOwnChild(supabase, childId));
  if (!child) {
    redirect("/parent");
  }
  await setActiveChildCookie(child.id);
  redirect("/today");
}
