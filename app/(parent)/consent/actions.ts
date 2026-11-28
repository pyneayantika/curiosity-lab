"use server";

import { redirect } from "next/navigation";
import { requireParent } from "@/lib/auth/parent";
import { CONSENT_VERSION, consentFormSchema } from "@/lib/consent/content";
import { fieldErrors, textField, type FormState } from "@/lib/forms";

export async function giveConsent(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = consentFormSchema.safeParse({ guardian: textField(formData, "guardian") });
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase, user } = await requireParent();
  // The time of agreement is set by the database clock, never by the app.
  const { error } = await supabase
    .from("consents")
    .insert({ parent_id: user.id, consent_version: CONSENT_VERSION, is_guardian: true });
  if (error) {
    return { error: "We could not save that. Please try again." };
  }

  redirect("/child/new");
}
