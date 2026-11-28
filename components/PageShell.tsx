import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  children: ReactNode;
};

/** Calm single-column page used across the parent space. Designed at 360 px first. */
export function PageShell({ title, children }: PageShellProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 px-4 py-8">
      <h1 className="text-2xl font-bold text-green-900">{title}</h1>
      {children}
    </main>
  );
}
