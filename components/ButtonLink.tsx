import Link from "next/link";
import type { ReactNode } from "react";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
};

/** A link that looks like a button, with a tap target of at least 44 px. */
export function ButtonLink({ href, children, variant = "primary" }: ButtonLinkProps) {
  const style =
    variant === "primary"
      ? "bg-green-800 text-white"
      : "border-2 border-green-800 bg-white text-green-900";
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 w-full items-center justify-center rounded-lg px-5 text-lg font-semibold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900 ${style}`}
    >
      {children}
    </Link>
  );
}
