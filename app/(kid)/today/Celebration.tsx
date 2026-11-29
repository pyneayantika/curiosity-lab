import Link from "next/link";
import { PipSays } from "@/components/PipSays";

type CelebrationProps = {
  nickname: string;
  newBadges?: string[];
};

/** Pip cheers after "I found it!", and shows any badge just earned. */
export function Celebration({ nickname, newBadges = [] }: CelebrationProps) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <div className="relative">
        <span aria-hidden="true" className="float-up absolute -top-2 left-6 text-2xl">✨</span>
        <span aria-hidden="true" className="float-up absolute -top-1 left-14 text-xl [animation-delay:200ms]">🌟</span>
        <PipSays mood="celebrate">You found it! Great exploring, {nickname}!</PipSays>
      </div>
      {newBadges.map((badge) => (
        <p key={badge} className="pop-in rounded-xl bg-yellow-100 p-4 text-center text-xl font-bold text-yellow-900">
          New badge! {badge}
        </p>
      ))}
      {newBadges.length > 0 ? (
        <Link
          href="/badges"
          className="inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-green-800 bg-white px-5 text-lg font-semibold text-green-900 focus-visible:outline-4 focus-visible:outline-green-900"
        >
          See my badges
        </Link>
      ) : null}
    </div>
  );
}
