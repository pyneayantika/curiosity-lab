"use client";

type ErrorPageProps = {
  reset: () => void;
};

/** Shown when something breaks. Never shows technical details to the user. */
export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-8">
      <h1 className="text-2xl font-bold text-green-900">Oops, something went wrong</h1>
      <p className="text-lg">Let&apos;s try that again.</p>
      <button
        type="button"
        onClick={reset}
        className="min-h-11 rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900"
      >
        Try again
      </button>
    </main>
  );
}
