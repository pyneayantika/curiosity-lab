"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  label: string;
  pendingLabel: string;
};

/** Full-width primary button that shows a waiting label while the form is sending. */
export function SubmitButton({ label, pendingLabel }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className="min-h-12 w-full rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900 disabled:bg-green-700/70"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
