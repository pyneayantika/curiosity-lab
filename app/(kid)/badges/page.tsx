import { redirect } from "next/navigation";
import { ExplorerCard } from "@/components/ExplorerCard";
import { PipSays } from "@/components/PipSays";
import { requireConsentedParentWith } from "@/lib/auth/parent";
import { findAvatar } from "@/lib/children/profile";
import { getActiveChild } from "@/lib/kid/active-child";
import { listCompletions } from "@/lib/kid/completions";
import { friendlyDate } from "@/lib/kid/dates";
import { journalEntries } from "@/lib/kid/journal";
import { ALL_BADGES, earnedBadges } from "@/lib/play/badges";
import { KidShell } from "../KidShell";
import { BadgeTile } from "./BadgeTile";

/** The Explorer Book: Explorer Card, badges (earned first) and the field journal. */
export default async function BadgesPage() {
  const { supabase, value: child } = await requireConsentedParentWith((sb) => getActiveChild(sb));
  if (!child) {
    redirect("/parent");
  }

  const completions = await listCompletions(supabase, child.id);
  const earned = new Set(earnedBadges(completions).map((b) => b.id));
  const ordered = [...ALL_BADGES].sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id)));
  const journal = journalEntries(completions);
  const line =
    earned.size === 0 ? "Your book is waiting for its first find!" : "Look at your book! Every badge came from exploring outside.";

  return (
    <KidShell current="badges" nickname={child.nickname} avatar={child.avatar}>
      <h1 className="kid-heading">{child.nickname}&apos;s Explorer Book</h1>
      <ExplorerCard nickname={child.nickname} avatarEmoji={findAvatar(child.avatar)?.emoji ?? "🌱"} since={friendlyDate(child.created_at)} />
      <PipSays mood={earned.size === 0 ? "curious" : "celebrate"} speak={line}>
        {line}
      </PipSays>
      <section aria-labelledby="badges-heading" className="flex flex-col gap-3">
        <h2 id="badges-heading" className="font-display text-2xl font-bold text-forest-900">🏅 Badges</h2>
        <ul className="grid grid-cols-2 gap-3" aria-label="Badges">
          {ordered.map((badge) => (
            <BadgeTile key={badge.id} badge={badge} earned={earned.has(badge.id)} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="journal-heading" className="card flex flex-col gap-3">
        <h2 id="journal-heading" className="font-display text-2xl font-bold text-forest-900">📓 Field Journal</h2>
        {journal.length === 0 ? (
          <p className="text-lg text-slate-600">Your first find will appear here.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-forest-900/10">
            {journal.map((entry, i) => (
              <li key={`${entry.date}-${entry.title}-${i}`} className="flex items-center gap-3 py-2.5">
                <span aria-hidden="true" className="text-2xl">{entry.emoji}</span>
                <span className="flex-1 text-lg font-semibold">{entry.title}</span>
                <span className="text-base text-slate-600">{friendlyDate(`${entry.date}T12:00:00+05:30`)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </KidShell>
  );
}
