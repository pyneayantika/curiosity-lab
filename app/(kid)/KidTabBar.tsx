import Link from "next/link";

export type KidPage = "today" | "ask" | "badges";

const TABS: { page: KidPage; href: string; icon: string; label: string }[] = [
  { page: "today", href: "/today", icon: "🧭", label: "Today" },
  { page: "ask", href: "/ask", icon: "💬", label: "Ask Pip" },
  { page: "badges", href: "/badges", icon: "🏅", label: "Badges" },
];

/** Bottom tab bar, like a phone app. Fixed to the bottom, with room for the phone's home bar. */
export function KidTabBar({ current }: { current: KidPage }) {
  return (
    <nav
      aria-label="Explorer menu"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-forest-900/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 py-1.5">
        {TABS.map((tab) => {
          const active = tab.page === current;
          return (
            <li key={tab.page}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center rounded-2xl font-display text-base font-bold leading-tight focus-visible:outline-4 focus-visible:outline-forest-900 ${
                  active ? "bg-mint-100 text-forest-900" : "text-slate-600"
                }`}
              >
                <span aria-hidden="true" className={`text-2xl ${active ? "" : "grayscale-[40%]"}`}>
                  {tab.icon}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
