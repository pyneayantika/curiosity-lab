import { PipSays } from "@/components/PipSays";
import { SubmitButton } from "@/components/SubmitButton";
import { finishOnboarding } from "./actions";

type ReadyStepProps = { sparkTitle: string | null; sparkEmoji: string | null };

/** Step 7: tease today's first mystery, then start it. */
export function ReadyStep({ sparkTitle, sparkEmoji }: ReadyStepProps) {
  const line = sparkTitle
    ? `Your first mystery is ready: ${sparkTitle}! Let's solve it together.`
    : "New mysteries are on the way. Come back soon!";
  return (
    <form action={finishOnboarding} className="flex flex-col gap-6">
      {sparkTitle ? (
        <div className="card pop-in flex flex-col items-center gap-2 bg-sky-100 text-center ring-sky-900/10">
          <span aria-hidden="true" className="text-6xl">{sparkEmoji}</span>
          <p className="font-display text-sm font-bold tracking-widest text-sky-900 uppercase">Today&apos;s mystery</p>
          <p className="kid-heading text-sky-900">{sparkTitle}</p>
        </div>
      ) : null}
      <PipSays mood="curious" speak={line}>
        {line}
      </PipSays>
      <SubmitButton label="Start today's Spark 🚀" pendingLabel="Opening…" />
    </form>
  );
}
