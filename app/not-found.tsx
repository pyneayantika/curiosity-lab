import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 px-4 py-8">
      <h1 className="text-2xl font-bold text-green-900">We can&apos;t find that page</h1>
      <p className="text-lg">It may have wandered off like a curious ant.</p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900"
      >
        Go home
      </Link>
    </main>
  );
}
