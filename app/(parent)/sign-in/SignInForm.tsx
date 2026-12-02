"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { initialFormState } from "@/lib/forms";
import { sendMagicLink } from "./actions";

export function SignInForm() {
  const [state, formAction] = useActionState(sendMagicLink, initialFormState);

  if (state.done) {
    return (
      <section aria-live="polite" className="card flex flex-col gap-3">
        <p aria-hidden="true" className="text-5xl">📬</p>
        <h2 className="font-display text-2xl font-bold text-forest-900">Check your email</h2>
        <p className="text-lg">We sent you a sign-in link. Tap it to continue.</p>
        <p className="text-base text-slate-600">Tip: open the link in this same browser.</p>
        <p className="text-base text-slate-700">
          Can&apos;t see it? Check your spam folder, or wait a minute and try again.
        </p>
      </section>
    );
  }

  const emailError = state.fieldErrors?.email;
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <label htmlFor="email" className="font-display text-xl font-bold text-forest-900">
        Your email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        required
        aria-invalid={Boolean(emailError)}
        aria-describedby={emailError ? "email-error" : undefined}
        className="field"
      />
      <FormError id="email-error" message={emailError} />
      <FormError message={state.error} />
      <SubmitButton label="Send me a sign-in link" pendingLabel="Sending..." />
    </form>
  );
}
