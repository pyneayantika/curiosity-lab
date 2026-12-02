"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  label: string;
  pendingLabel: string;
  variant?: "primary" | "green" | "secondary";
};

/** Full-width "toy" button that shows a waiting label while the form is sending. */
export function SubmitButton({ label, pendingLabel, variant = "primary" }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={`btn btn-${variant}`}>
      {pending ? pendingLabel : label}
    </button>
  );
}
