"use client";

import { Pip } from "@/components/Pip";

type ErrorPageProps = {
  reset: () => void;
};

/** Shown when something breaks. Never shows technical details to the user. */
export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="bg-leaves flex min-h-screen flex-col items-center justify-center gap-5 px-4 py-8 text-center">
      <Pip mood="sleepy" size={120} />
      <h1 className="kid-heading">Oops, something went wrong</h1>
      <p className="text-xl">Let&apos;s try that again.</p>
      <div className="w-full max-w-xs">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
      </div>
    </main>
  );
}
