import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { SiteFooter } from "./SiteFooter";

type PageShellProps = {
  title: string;
  children: ReactNode;
  /** Wider layout for pages that use two columns on laptops. */
  wide?: boolean;
  intro?: ReactNode;
};

/** Calm page frame for the parent space: logo, title, content, footer. 360 px first. */
export function PageShell({ title, children, wide = false, intro }: PageShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-mint-50">
      <header className="mx-auto flex w-full max-w-5xl items-center px-4 pt-4">
        <Logo />
      </header>
      <main className={`mx-auto flex w-full flex-col gap-5 px-4 py-6 ${wide ? "max-w-5xl" : "max-w-xl"}`}>
        <div className="flex flex-col gap-2">
          <h1 className="parent-heading text-3xl">{title}</h1>
          {intro ? <div className="text-lg text-slate-600">{intro}</div> : null}
        </div>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
