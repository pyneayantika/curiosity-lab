import { SAFETY_LINE } from "@/lib/content/schema";
import { FoundButton } from "./FoundButton";

type MissionCardProps = {
  sparkId: string;
  mission: string;
  showSafetyLine: boolean;
  nickname: string;
  alreadyFound: boolean;
};

export function MissionCard({ sparkId, mission, showSafetyLine, nickname, alreadyFound }: MissionCardProps) {
  return (
    <section aria-labelledby="mission-heading" className="flex flex-col gap-3 rounded-xl bg-green-50 p-4">
      <h2 id="mission-heading" className="text-xl font-bold text-green-900">
        🧭 Your mission
      </h2>
      <p className="text-xl leading-relaxed">{mission}</p>
      {showSafetyLine ? (
        <p className="rounded-lg bg-orange-100 p-3 text-lg font-semibold text-orange-900">✋ {SAFETY_LINE}</p>
      ) : null}
      <FoundButton sparkId={sparkId} nickname={nickname} alreadyFound={alreadyFound} />
    </section>
  );
}
