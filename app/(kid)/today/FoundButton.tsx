"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { initialFormState } from "@/lib/forms";
import { markMissionFound } from "./actions";

type FoundButtonProps = {
  sparkId: string;
  nickname: string;
  alreadyFound: boolean;
};

export function FoundButton({ sparkId, nickname, alreadyFound }: FoundButtonProps) {
  const [state, formAction] = useActionState(markMissionFound, initialFormState);

  if (alreadyFound || state.done) {
    return (
      <p role="status" className="rounded-lg bg-yellow-100 p-4 text-center text-xl font-semibold text-yellow-900">
        🌟 You found it! Great exploring, {nickname}!
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="sparkId" value={sparkId} />
      <FormError message={state.error} />
      <SubmitButton label="I found it!" pendingLabel="Saving..." />
    </form>
  );
}
