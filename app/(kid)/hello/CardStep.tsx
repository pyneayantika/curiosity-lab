import { ExplorerCard } from "@/components/ExplorerCard";
import { PipSays } from "@/components/PipSays";

type CardStepProps = { nickname: string; avatarEmoji: string; since: string; onNext: () => void };

/** Step 4: the Explorer Card is stamped. The child is now officially an explorer. */
export function CardStep({ nickname, avatarEmoji, since, onNext }: CardStepProps) {
  const line = `Wow! You're now an official Nature Explorer, ${nickname}!`;
  return (
    <div className="flex flex-col gap-6">
      <ExplorerCard nickname={nickname} avatarEmoji={avatarEmoji} since={since} fresh />
      <PipSays mood="celebrate" speak={line}>
        {line}
      </PipSays>
      <button type="button" onClick={onNext} className="btn btn-primary">
        I&apos;m ready! 🧭
      </button>
    </div>
  );
}
