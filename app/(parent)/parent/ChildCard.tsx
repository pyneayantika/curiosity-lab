import type { ChildSummary } from "@/lib/auth/parent";
import { AGE_BANDS, findAvatar } from "@/lib/children/profile";
import { SubmitButton } from "@/components/SubmitButton";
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
        <SubmitButton label={`Start ${child.nickname}'s Spark`} pendingLabel="Starting..." />
      </form>
    </li>
  );
}
