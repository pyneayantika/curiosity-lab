import { SAFETY_LINE } from "@/lib/content/schema";
import { FoundButton } from "./FoundButton";

type MissionCardProps = {
  sparkId: string;
  mission: string;
  showSafetyLine: boolean;
  nickname: string;
  alreadyFound: boolean;
  teaser: string;
};

export function MissionCard({ sparkId, mission, showSafetyLine, nickname, alreadyFound, teaser }: MissionCardProps) {
  return (
    <section aria-labelledby="mission-heading" className="flex flex-col gap-4 rounded-[var(--radius-hero)] bg-forest-800 p-5 text-white shadow-[0_6px_0_var(--color-forest-900)]">
      <h2 id="mission-heading" className="font-display text-2xl font-extrabold">
        🧭 Your mission
      </h2>
      <p className="text-xl leading-relaxed font-semibold">{mission}</p>
      {showSafetyLine ? (
        <p className="rounded-2xl bg-sunset-100 p-3 text-lg font-bold text-sunset-800">✋ {SAFETY_LINE}</p>
      ) : null}
      <FoundButton sparkId={sparkId} nickname={nickname} alreadyFound={alreadyFound} teaser={teaser} />
    </section>
  );
}
