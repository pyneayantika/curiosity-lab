"use client";

import { useState } from "react";
import { Pip } from "@/components/Pip";
import { SpeakButton } from "@/components/SpeakButton";

const LINE = "Someone is sleeping under these leaves… tap the leaves to wake them up!";
const LEAVES = ["🍂", "🌿", "🍁", "🌿", "🍂", "🍁", "🌿"];

/** Step 1: tap the leaf pile three times; leaves fly and Pip pops out. */
export function WakePipStep({ onNext }: { onNext: () => void }) {
  const [taps, setTaps] = useState(0);
  const awake = taps >= 3;
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <div className="flex items-start gap-2">
        <p className="kid-heading text-2xl">{awake ? "Oh! Someone woke up!" : LINE}</p>
        <SpeakButton text={awake ? "Oh! Someone woke up!" : LINE} />
      </div>
      <button
        type="button"
        onClick={() => setTaps((t) => Math.min(3, t + 1))}
        disabled={awake}
        aria-label={awake ? "Pip is awake" : `Tap the leaves (${3 - taps} more)`}
        className="relative flex h-60 w-full items-end justify-center rounded-[var(--radius-hero)] bg-mint-100 focus-visible:outline-4 focus-visible:outline-forest-900"
      >
        <span className={`mb-6 transition-all duration-300 ${awake ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
          <Pip mood={awake ? "hello" : "sleepy"} size={140} />
        </span>
        {!awake ? <span aria-hidden="true" className="absolute top-6 right-8 font-display text-2xl text-forest-800 zzz">z</span> : null}
        <span aria-hidden="true" className={`absolute inset-x-0 bottom-4 flex flex-wrap justify-center gap-1 text-5xl ${taps > 0 && !awake ? "wiggle" : ""}`}>
          {LEAVES.map((leaf, i) => (
            <span
              key={i}
              className={i < taps * 3 ? "leaf-fly" : ""}
              style={{ ["--fly-x" as string]: `${(i - 3) * 22}px`, opacity: awake ? 0 : undefined } as React.CSSProperties}
            >
              {leaf}
            </span>
          ))}
        </span>
      </button>
      {awake ? (
        <button type="button" onClick={onNext} className="btn btn-primary pop-in">
          Say hello 👋
        </button>
      ) : (
        <p className="text-lg font-semibold text-slate-600" aria-live="polite">
          {taps === 0 ? "Tap the leaves!" : `Keep going… ${3 - taps} more!`}
        </p>
      )}
    </div>
  );
}
