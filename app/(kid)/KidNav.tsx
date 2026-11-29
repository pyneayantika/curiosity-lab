import Link from "next/link";

type KidNavProps = {
  current: "today" | "badges";
};

const LINK =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-2 text-base font-semibold focus-visible:outline-4 focus-visible:outline-green-900";

/** Small menu for the kid space. The grown-ups link goes back to the parent page. */
export function KidNav({ current }: KidNavProps) {
  const style = (page: KidNavProps["current"]) =>
    page === current ? `${LINK} bg-green-800 text-white` : `${LINK} bg-green-50 text-green-900`;
  return (
    <nav aria-label="Explorer menu" className="flex gap-2">
      <Link href="/today" className={style("today")} aria-current={current === "today" ? "page" : undefined}>
        🧭 Today
      </Link>
      <Link href="/badges" className={style("badges")} aria-current={current === "badges" ? "page" : undefined}>
        🏅 Badges
      </Link>
      <Link href="/parent" className={`${LINK} text-slate-700 underline`}>
        Grown-ups
      </Link>
    </nav>
  );
}
