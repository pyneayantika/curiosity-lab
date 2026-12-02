import Link from "next/link";
import { PipSays } from "@/components/PipSays";

type CelebrationProps = {
  nickname: string;
  newBadges?: string[];
  teaser: string;
};

/** Pip cheers after "I found it!", shows any badge just earned, then teases tomorrow's mystery. */
export function Celebration({ nickname, newBadges = [], teaser }: CelebrationProps) {
  const line = `You found it! Great exploring, ${nickname}!`;
  return (
    <div role="status" className="flex flex-col gap-3 text-ink-900">
      <div className="relative">
        <span aria-hidden="true" className="float-up absolute -top-2 left-6 text-2xl">✨</span>
        <span aria-hidden="true" className="float-up absolute -top-1 left-14 text-xl [animation-delay:200ms]">🌟</span>
        <PipSays mood="celebrate" speak={line}>
          {line}
        </PipSays>
      </div>
      {newBadges.map((badge) => (
        <p key={badge} className="pop-in rounded-3xl bg-sun-100 p-4 text-center font-display text-xl font-extrabold text-sun-900 ring-4 ring-sun-300">
          New badge! {badge}
        </p>
      ))}
      <div className="rounded-3xl bg-sky-100 p-4 text-sky-900">
        <p className="font-display text-sm font-bold tracking-widest uppercase">Tomorrow&apos;s mystery</p>
        <p className="mt-1 text-lg font-bold">{teaser}</p>
      </div>
      {newBadges.length > 0 ? (
        <Link href="/badges" className="btn btn-secondary">
          See my Explorer Book
        </Link>
      ) : null}
    </div>
  );
}
