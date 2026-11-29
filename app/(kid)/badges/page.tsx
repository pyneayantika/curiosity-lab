import { redirect } from "next/navigation";
import { PipSays } from "@/components/PipSays";
import { requireConsentedParent } from "@/lib/auth/parent";
import { getActiveChild } from "@/lib/kid/active-child";
import { listCompletions } from "@/lib/kid/completions";
import { ALL_BADGES, earnedBadges } from "@/lib/play/badges";
import { KidNav } from "../KidNav";
import { BadgeTile } from "./BadgeTile";

export default async function BadgesPage() {
  const { supabase } = await requireConsentedParent();
  const child = await getActiveChild(supabase);
  if (!child) {
    redirect("/parent");
  }

  const earned = new Set(earnedBadges(await listCompletions(supabase, child.id)).map((b) => b.id));
  // Earned badges first, then the ones still to find.
  const ordered = [...ALL_BADGES].sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id)));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-6">
      <KidNav current="badges" />
      <h1 className="text-3xl font-bold text-green-900">{child.nickname}&apos;s badges</h1>
      <PipSays>
        {earned.size === 0
          ? "Your first badge is waiting! Do today's mission to find it."
          : "Look at your badges! Every one came from exploring outside."}
      </PipSays>
      <ul className="grid grid-cols-2 gap-3" aria-label="Badges">
        {ordered.map((badge) => (
          <BadgeTile key={badge.id} badge={badge} earned={earned.has(badge.id)} />
        ))}
      </ul>
    </main>
  );
}
