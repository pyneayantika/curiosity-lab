import type { Badge } from "@/lib/play/badges";

type BadgeTileProps = {
  badge: Badge;
  earned: boolean;
};

/** An earned badge in colour, or a friendly "?" with a hint. Never a lock. */
export function BadgeTile({ badge, earned }: BadgeTileProps) {
  return (
    <li
      className={`flex flex-col items-center gap-1 rounded-xl p-3 text-center ${
        earned ? "bg-yellow-100 ring-2 ring-yellow-300" : "bg-slate-50 ring-2 ring-slate-200"
      }`}
    >
      <span aria-hidden="true" className="text-4xl">
        {earned ? badge.emoji : "❓"}
      </span>
      <span className={`text-base font-bold ${earned ? "text-yellow-900" : "text-slate-800"}`}>{badge.name}</span>
      <span className="sr-only">{earned ? "Earned." : "Not yet."}</span>
      {earned ? null : <span className="text-sm text-slate-700">{badge.hint}</span>}
    </li>
  );
}
