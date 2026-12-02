import Link from "next/link";

/** Footer for public and parent pages. */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-forest-900/10 bg-white/60">
      <nav aria-label="Footer" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-6 text-base">
        <Link href="/how-we-check" className="inline-flex min-h-11 items-center text-forest-900 underline underline-offset-4">
          How we check facts
        </Link>
        <span className="text-slate-600">Made in Pune for curious kids 🌱</span>
      </nav>
    </footer>
  );
}
