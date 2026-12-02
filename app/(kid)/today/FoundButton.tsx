"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/FormError";
import { SubmitButton } from "@/components/SubmitButton";
import { initialFormState } from "@/lib/forms";
import { OFFLINE_LINE } from "@/lib/pwa/use-online";
import { markMissionFound } from "./actions";
import { Celebration } from "./Celebration";

type FoundButtonProps = {
  sparkId: string;
  nickname: string;
  alreadyFound: boolean;
  teaser: string;
};

export function FoundButton({ sparkId, nickname, alreadyFound, teaser }: FoundButtonProps) {
  const [state, formAction] = useActionState(markMissionFound, initialFormState);
  const [offline, setOffline] = useState(false);

  if (alreadyFound || state.done) {
    return <Celebration nickname={nickname} newBadges={state.newBadges} teaser={teaser} />;
  }

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!navigator.onLine) {
          event.preventDefault();
          setOffline(true);
        }
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="sparkId" value={sparkId} />
      <FormError message={offline ? OFFLINE_LINE : state.error} />
      <SubmitButton label="I found it! 🎉" pendingLabel="Saving..." />
    </form>
  );
}
