import type { WeekDay } from "@/lib/play/badges";
import { weekMessage } from "@/lib/play/badges";

/** Seven gentle dots for this week. An empty dot is just empty: nothing is lost. */
export function WeekView({ days }: { days: WeekDay[] }) {
  const exploredCount = days.filter((d) => d.explored).length;
  return (
    <section aria-label="This week" className="flex flex-col gap-2 rounded-xl bg-amber-50 p-3">
      <p className="text-lg font-semibold text-amber-900">{weekMessage(days)}</p>
      <ol className="flex justify-between" aria-label={`${exploredCount} of 7 days explored this week`}>
        {days.map((day) => (
          <li key={day.date} className="flex flex-col items-center gap-1">
            <span
              aria-hidden="true"
              className={`flex size-9 items-center justify-center rounded-full text-lg ${
                day.explored ? "bg-green-600 text-white" : "bg-white ring-2 ring-amber-200"
              } ${day.isToday ? "ring-4 ring-amber-400" : ""}`}
            >
              {day.explored ? "🌿" : ""}
            </span>
            <span aria-hidden="true" className="text-sm text-amber-900">
              {day.label}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
