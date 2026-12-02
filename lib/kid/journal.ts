import { ALL_SPARKS } from "@/lib/content/sparks";
import { WARMUP } from "@/lib/content/warmup";
import type { Completion } from "@/lib/play/badges";

export type JournalEntry = { date: string; title: string; emoji: string };

const byId = new Map<string, { title: string; emoji: string }>([
  [WARMUP.id, { title: WARMUP.title, emoji: WARMUP.emoji }],
  ...ALL_SPARKS.map((s) => [s.id, { title: s.title, emoji: s.emoji }] as const),
]);

/** One line per find, newest first. Unknown ids (old content) are skipped. */
export function journalEntries(completions: readonly Completion[]): JournalEntry[] {
  return [...completions]
    .sort((a, b) => b.completed_on.localeCompare(a.completed_on))
    .flatMap((c) => {
      const item = byId.get(c.spark_id);
      return item ? [{ date: c.completed_on, ...item }] : [];
    });
}
