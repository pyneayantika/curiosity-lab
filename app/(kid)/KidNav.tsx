import Link from "next/link";
import { OfflineBanner } from "@/components/OfflineBanner";

type Page = "today" | "ask" | "badges";

type KidNavProps = {
  current: Page;
};

const TABS: { page: Page | "grown-ups"; href: string; icon: string; label: string }[] = [
  { page: "today", href: "/today", icon: "🧭", label: "Today" },
  { page: "ask", href: "/ask", icon: "💬", label: "Ask" },
  { page: "badges", href: "/badges", icon: "🏅", label: "Badges" },
  { page: "grown-ups", href: "/parent", icon: "👪", label: "Grown-ups" },
];

/** Tab bar for the kid space: icon above a short label, so it fits a 360 px phone. */
export function KidNav({ current }: KidNavProps) {
  return (
    <>
      <nav aria-label="Explorer menu" className="grid grid-cols-4 gap-1.5">
        {TABS.map((tab) => {
          const active = tab.page === current;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center rounded-lg px-1 text-sm font-semibold leading-tight focus-visible:outline-4 focus-visible:outline-green-900 ${
                active ? "bg-green-800 text-white" : "bg-green-50 text-green-900"
              }`}
            >
              <span aria-hidden="true" className="text-xl">
                {tab.icon}
              </span>
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <OfflineBanner />
    </>
  );
}
