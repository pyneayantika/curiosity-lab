"use server";

import { headers } from "next/headers";
import { signInSchema } from "@/lib/auth/email";
import { fieldErrors, textField, type FormState } from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";

/** Works out this site's own address, so the email link comes back here (including previews). */
async function siteOrigin(): Promise<string | null> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin && URL.canParse(origin)) {
    return new URL(origin).origin;
  }
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return host ? `https://${host}` : null;
}

export async function sendMagicLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = textField(formData, "email") ?? "";
  const values = { email };
  const parsed = signInSchema.safeParse({ email });
  if (!parsed.success) {
    return { fieldErrors: fieldErrors(parsed.error), values };
  }

  const origin = await siteOrigin();
  if (!origin) {
    return { error: "Something went wrong. Please try again." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: { emailRedirectTo: `${origin}/auth/confirm`, shouldCreateUser: true },
    });
    if (error) {
      return error.status === 429
        ? { error: "Too many tries. Please wait a minute, then try again.", values }
        : { error: "We could not send the email. Please try again.", values };
    }
  } catch {
    return { error: "We could not send the email. Please try again.", values };
  }

  return { done: true };
}
