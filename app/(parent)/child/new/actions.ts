"use server";

import { redirect } from "next/navigation";
import { requireConsentedParent } from "@/lib/auth/parent";
import { childProfileSchema, PILOT_CITY } from "@/lib/children/profile";
import { fieldErrors, textField, type FormState } from "@/lib/forms";

export async function createChild(_prev: FormState, formData: FormData): Promise<FormState> {
  // Read only the fields we allow. Anything else in the form is ignored.
  const input = {
    nickname: textField(formData, "nickname"),
    ageBand: textField(formData, "ageBand"),
    avatar: textField(formData, "avatar"),
  };
  const values = {
    nickname: input.nickname ?? "",
    ageBand: input.ageBand ?? "",
    avatar: input.avatar ?? "",
  };
  const parsed = childProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  // Sends the parent to sign-in or consent first if needed. The database also blocks
  // child profiles without consent.
  const { supabase, user } = await requireConsentedParent();
  const { error } = await supabase.from("children").insert({
    parent_id: user.id,
    nickname: parsed.data.nickname,
    age_band: parsed.data.ageBand,
    avatar: parsed.data.avatar,
    city: PILOT_CITY,
  });
  if (error) {
    return { error: "We could not save that. Please try again.", values };
  }

  redirect("/parent?ready=1");
}
