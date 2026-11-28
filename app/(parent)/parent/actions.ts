"use server";

import { redirect } from "next/navigation";
import { requireConsentedParent } from "@/lib/auth/parent";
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
  const { supabase } = await requireConsentedParent();
  const child = await loadOwnChild(supabase, textField(formData, "childId") ?? "");
  if (!child) {
    redirect("/parent");
  }
  await setActiveChildCookie(child.id);
  redirect("/today");
}
