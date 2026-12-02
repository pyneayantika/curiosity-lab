import type { Badge } from "@/lib/play/badges";

type BadgeTileProps = {
  badge: Badge;
  earned: boolean;
};

/** An earned badge in colour, or a friendly "?" with a hint. Never a lock. */
export function BadgeTile({ badge, earned }: BadgeTileProps) {
  return (
    <li
      className={`flex flex-col items-center gap-1 rounded-3xl p-4 text-center ${
        earned ? "bg-sun-100 ring-4 ring-sun-300" : "bg-white ring-2 ring-forest-900/10"
      }`}
    >
      <span aria-hidden="true" className="text-5xl">
        {earned ? badge.emoji : "❓"}
      </span>
      <span className={`font-display text-lg font-bold leading-tight ${earned ? "text-sun-900" : "text-forest-900"}`}>{badge.name}</span>
      <span className="sr-only">{earned ? "Earned." : "Not yet."}</span>
      {earned ? null : <span className="text-sm text-slate-600">{badge.hint}</span>}
    </li>
  );
}
