import Link from "next/link";
import { Pip } from "./Pip";

/** Pip + wordmark. Links home. */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 rounded-lg focus-visible:outline-4 focus-visible:outline-forest-900">
      <Pip mood="thinking" size={36} />
      <span className="font-display text-xl font-extrabold text-forest-900">Curiosity Lab</span>
    </Link>
  );
}
