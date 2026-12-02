"use client";

import { useState } from "react";
import { FormError } from "@/components/FormError";
import { PipSays } from "@/components/PipSays";
import { OFFLINE_LINE } from "@/lib/pwa/use-online";

const CHOICES = [
  { id: "leaf", emoji: "🍃", label: "A leaf" },
  { id: "plant", emoji: "🪴", label: "A plant" },
  { id: "other", emoji: "✨", label: "Something else" },
] as const;

type WarmupStepProps = { onFound: (choice: string) => Promise<string | null> };

/** Step 5: the first real-world mission. Pip waits; no timers. */
export function WarmupStep({ onFound }: WarmupStepProps) {
  const [phase, setPhase] = useState<"go" | "what">("go");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (phase === "go") {
    const line = "Your first mission: find something green near you. Go! I'll wait right here.";
    return (
      <div className="flex flex-col gap-6">
        <p className="self-start rounded-full bg-sun-100 px-3 py-1 font-display text-base font-bold text-sun-900">🧭 Mission 1</p>
        <h1 className="kid-heading text-4xl">Find something <span className="text-leaf-600">green</span>!</h1>
        <PipSays mood="sleepy" speak={line}>
          {line}
        </PipSays>
        <button type="button" onClick={() => setPhase("what")} className="btn btn-primary text-2xl">
          I found it! 🎉
        </button>
      </div>
    );
  }

  async function choose(choice: string) {
    if (!navigator.onLine) {
      setError(OFFLINE_LINE);
      return;
    }
    setSaving(true);
    setError(await onFound(choice));
    setSaving(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <PipSays mood="curious" speak="Ooh! What was it?">
        Ooh! What was it?
      </PipSays>
      <fieldset className="grid grid-cols-3 gap-3" disabled={saving}>
        <legend className="sr-only">What did you find?</legend>
        {CHOICES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => choose(c.id)}
            className="card flex min-h-32 flex-col items-center justify-center gap-2 p-3 font-display text-lg font-bold text-forest-900 focus-visible:outline-4 focus-visible:outline-forest-900 active:translate-y-1"
          >
            <span aria-hidden="true" className="text-5xl">{c.emoji}</span>
            {c.label}
          </button>
        ))}
      </fieldset>
      {saving ? <p role="status" className="text-center text-lg">Saving your find…</p> : null}
      <FormError message={error ?? undefined} />
    </div>
  );
}
