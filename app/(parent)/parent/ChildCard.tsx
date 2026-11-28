import type { ChildSummary } from "@/lib/auth/parent";
import { AGE_BANDS, findAvatar } from "@/lib/children/profile";
import { startSpark } from "./actions";

export function ChildCard({ child }: { child: ChildSummary }) {
  const avatar = findAvatar(child.avatar);
  const ageLabel = AGE_BANDS.find((band) => band.id === child.age_band)?.label ?? "";
  return (
    <li className="flex flex-col gap-3 rounded-lg border-2 border-slate-200 p-4">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="text-4xl">
          {avatar?.emoji ?? "🌱"}
        </span>
        <div>
          <p className="text-xl font-semibold">{child.nickname}</p>
          <p className="text-base text-slate-700">{ageLabel}</p>
        </div>
      </div>
      <form action={startSpark}>
        <input type="hidden" name="childId" value={child.id} />
        <button
          type="submit"
          className="min-h-12 w-full rounded-lg bg-green-800 px-5 text-lg font-semibold text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-green-900"
        >
          Start {child.nickname}&apos;s Spark
        </button>
      </form>
    </li>
  );
}
