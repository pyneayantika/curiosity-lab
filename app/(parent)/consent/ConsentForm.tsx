"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { initialFormState } from "@/lib/forms";
import { giveConsent } from "./actions";

export function ConsentForm() {
  const [state, formAction] = useActionState(giveConsent, initialFormState);
  const guardianError = state.fieldErrors?.guardian;

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <label className="card flex min-h-11 cursor-pointer items-start gap-3 text-lg font-semibold">
        <input
          type="checkbox"
          name="guardian"
          required
          aria-invalid={Boolean(guardianError)}
          aria-describedby={guardianError ? "guardian-error" : undefined}
          className="mt-1 size-6 shrink-0 accent-forest-800"
        />
        <span>I am this child&apos;s parent or guardian, and I agree.</span>
      </label>
      <FormError id="guardian-error" message={guardianError} />
      <FormError message={state.error} />
      <SubmitButton label="I agree" pendingLabel="Saving..." />
    </form>
  );
}
