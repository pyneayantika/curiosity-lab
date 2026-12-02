import { PipSays } from "@/components/PipSays";

type CelebrateStepProps = { nickname: string; found: string; badges: string[]; onNext: () => void };

/** Step 6: the first find is celebrated, with the real First Find badge and a journal line. */
export function CelebrateStep({ nickname, found, badges, onNext }: CelebrateStepProps) {
  const line = `Amazing, ${nickname}! You found ${found}. That's your very first discovery!`;
  return (
    <div className="flex flex-col gap-5" role="status">
      <div className="relative">
        <span aria-hidden="true" className="float-up absolute -top-2 left-8 text-3xl">✨</span>
        <span aria-hidden="true" className="float-up absolute -top-1 left-20 text-2xl [animation-delay:200ms]">🌟</span>
        <span aria-hidden="true" className="float-up absolute top-2 left-32 text-2xl [animation-delay:400ms]">🍃</span>
        <PipSays mood="celebrate" size={100} speak={line}>
          {line}
        </PipSays>
      </div>
      {badges.map((badge) => (
        <p key={badge} className="pop-in rounded-3xl bg-sun-100 p-5 text-center font-display text-2xl font-extrabold text-sun-900 ring-4 ring-sun-300">
          New badge! {badge}
        </p>
      ))}
      <div className="card">
        <p className="font-display text-lg font-bold text-forest-900">📓 Your Field Journal</p>
        <p className="mt-1 text-lg">Day 1 · Found {found} 🌿</p>
      </div>
      <button type="button" onClick={onNext} className="btn btn-primary">
        What&apos;s next? 👀
      </button>
    </div>
  );
}
