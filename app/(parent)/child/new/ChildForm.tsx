"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { PILOT_CITY } from "@/lib/children/profile";
import { initialFormState } from "@/lib/forms";
import { createChild } from "./actions";
import { AgeBandPicker } from "./AgeBandPicker";
import { AvatarPicker } from "./AvatarPicker";

export function ChildForm() {
  const [state, formAction] = useActionState(createChild, initialFormState);
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="nickname" className="text-lg font-medium">
          Nickname
        </label>
        <p id="nickname-hint" className="text-base text-slate-700">
          A fun name, not their real full name.
        </p>
        <input
          id="nickname"
          name="nickname"
          type="text"
          autoComplete="off"
          maxLength={20}
          defaultValue={values.nickname}
          required
          aria-invalid={Boolean(errors.nickname)}
          aria-describedby={errors.nickname ? "nickname-hint nickname-error" : "nickname-hint"}
          className="min-h-12 rounded-lg border-2 border-slate-400 px-3 text-lg focus:border-green-800 focus:outline-none"
        />
        <FormError id="nickname-error" message={errors.nickname} />
      </div>

      <AgeBandPicker error={errors.ageBand} selected={values.ageBand} />
      <FormError id="ageBand-error" message={errors.ageBand} />

      <AvatarPicker error={errors.avatar} selected={values.avatar} />
      <FormError id="avatar-error" message={errors.avatar} />

      <p className="text-lg">
        <span className="font-medium">City:</span> {PILOT_CITY}
      </p>

      <FormError message={state.error} />
      <SubmitButton label="Save" pendingLabel="Saving..." />
    </form>
  );
}
