import { SubmitButton } from "@/components/SubmitButton";
import type { ChildSummary } from "@/lib/auth/parent";
import { AGE_BANDS, findAvatar } from "@/lib/children/profile";
import type { ChildProgress } from "@/lib/kid/family-progress";
import { startSpark } from "./actions";

type ChildCardProps = { child: ChildSummary; progress?: ChildProgress };

/** One child: avatar, age group, this week at a glance, and the button that hands over the phone. */
export function ChildCard({ child, progress }: ChildCardProps) {
  const avatar = findAvatar(child.avatar);
  const ageLabel = AGE_BANDS.find((band) => band.id === child.age_band)?.label ?? "";
  const firstTime = !child.onboarded_at;
  return (
    <li className="card flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-2xl bg-mint-100 text-4xl">
          {avatar?.emoji ?? "🌱"}
        </span>
        <div>
          <p className="font-display text-2xl font-bold text-forest-900">{child.nickname}</p>
          <p className="text-base text-slate-600">{ageLabel}</p>
        </div>
      </div>
      {progress && !firstTime ? (
        <p className="flex flex-wrap gap-2 text-base font-semibold">
          <span className="rounded-full bg-mint-100 px-3 py-1 text-forest-900">🍃 {progress.daysThisWeek} of 7 days this week</span>
          <span className="rounded-full bg-sun-100 px-3 py-1 text-sun-900">🏅 {progress.badges} {progress.badges === 1 ? "badge" : "badges"}</span>
        </p>
      ) : null}
      <form action={startSpark}>
        <input type="hidden" name="childId" value={child.id} />
        <SubmitButton
          label={firstTime ? `Start ${child.nickname}'s adventure` : `Start ${child.nickname}'s Spark`}
          pendingLabel="Starting..."
        />
      </form>
    </li>
  );
}
