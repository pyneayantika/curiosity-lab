import Link from "next/link";
import { Logo } from "../Logo";

/** Top bar for public pages: logo, two links on larger screens, and Sign in. */
export function PublicHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
      <Logo />
      <nav aria-label="Main" className="flex items-center gap-2">
        <a href="#how" className="hidden min-h-11 items-center px-3 font-semibold text-forest-900 md:inline-flex">
          How it works
        </a>
        <Link href="/how-we-check" className="hidden min-h-11 items-center px-3 font-semibold text-forest-900 md:inline-flex">
          How we check facts
        </Link>
        <Link href="/sign-in" className="btn btn-secondary w-auto min-h-11 px-5 text-lg">
          Sign in
        </Link>
      </nav>
    </header>
  );
}
