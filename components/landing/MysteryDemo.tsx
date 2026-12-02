"use client";

import { useState } from "react";
import { ButtonLink } from "../ButtonLink";

type MysteryDemoProps = { title: string; emoji: string; story: string[]; mission: string };

/** "Try a mystery": a parent taps to reveal the clue, then sees the real-world mission. */
export function MysteryDemo({ title, emoji, story, mission }: MysteryDemoProps) {
  const [revealed, setRevealed] = useState(false);
  const opening = story.slice(0, 3);
  const clue = story.slice(3, 5);
  return (
    <div className="card mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <p className="self-start rounded-full bg-mint-100 px-3 py-1 font-display text-sm font-bold tracking-wide text-forest-900 uppercase">
        A real daily mystery
      </p>
      <h3 className="font-display text-3xl font-extrabold text-forest-900">
        <span aria-hidden="true">{emoji}</span> {title}
      </h3>
      {opening.map((p) => (
        <p key={p} className="text-lg leading-relaxed">{p}</p>
      ))}
      {revealed ? (
        <div className="rise-in flex flex-col gap-4" aria-live="polite">
          {clue.map((p) => (
            <p key={p} className="text-lg leading-relaxed">{p}</p>
          ))}
          <div className="rounded-3xl bg-forest-800 p-5 text-white">
            <p className="font-display text-xl font-extrabold">🧭 Then the mission, outside:</p>
            <p className="mt-1 text-lg font-semibold">{mission}</p>
          </div>
          <p className="text-base text-slate-600">Your child gets a new mystery like this every day, read aloud by Pip.</p>
          <ButtonLink href="/sign-in">Start free</ButtonLink>
        </div>
      ) : (
        <button type="button" onClick={() => setRevealed(true)} className="btn btn-green">
          🔍 Look for a clue
        </button>
      )}
    </div>
  );
}
