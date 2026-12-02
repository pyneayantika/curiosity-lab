import { z } from "zod";
import badgesJson from "@/content/badges.json";
import { daysBetween } from "@/lib/content/today";
import { WARMUP } from "@/lib/content/warmup";

const ruleSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("any_mission") }),
  z.strictObject({ type: z.literal("sparks"), spark_ids: z.array(z.string()).min(1), count: z.number().int().min(1) }),
  z.strictObject({ type: z.literal("days_in_week"), count: z.number().int().min(1).max(7) }),
  z.strictObject({ type: z.literal("distinct_missions"), count: z.number().int().min(1) }),
]);

export const badgeSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  emoji: z.string().min(1).max(8),
  name: z.string().min(1).max(30),
  hint: z.string().min(1).max(100),
  rule: ruleSchema,
});

export type Badge = z.infer<typeof badgeSchema>;

/** Explorer badges, earned only by real-world missions (CLAUDE.md principle 2). */
export const ALL_BADGES: readonly Badge[] = z.array(badgeSchema).parse(badgesJson);

/** One "I found it" record: which Spark, and on which Pune date (YYYY-MM-DD). */
export type Completion = { spark_id: string; completed_on: string };

/** Monday of the week (YYYY-MM-DD) that a date falls in. */
export function weekStart(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const mondayOffset = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - mondayOffset);
  return d.toISOString().slice(0, 10);
}

function isEarned(badge: Badge, completions: readonly Completion[]): boolean {
  // The onboarding warm-up is a real find (First Find) but not a daily Spark.
  const sparks = new Set(completions.map((c) => c.spark_id).filter((id) => id !== WARMUP.id));
  const rule = badge.rule;
  switch (rule.type) {
    case "any_mission":
      return completions.length > 0;
    case "sparks":
      return rule.spark_ids.filter((id) => sparks.has(id)).length >= rule.count;
    case "distinct_missions":
      return sparks.size >= rule.count;
    case "days_in_week": {
      const daysByWeek = new Map<string, Set<string>>();
      for (const c of completions) {
        const week = weekStart(c.completed_on);
        const days = daysByWeek.get(week) ?? new Set<string>();
        days.add(c.completed_on);
        daysByWeek.set(week, days);
      }
      return [...daysByWeek.values()].some((days) => days.size >= rule.count);
    }
  }
}

/**
 * Badges earned from all of a child's missions so far. Worked out from history every time,
 * so a badge, once earned, can never be lost.
 */
export function earnedBadges(completions: readonly Completion[], badges: readonly Badge[] = ALL_BADGES): Badge[] {
  return badges.filter((badge) => isEarned(badge, completions));
}

/** Badges that this new mission unlocks. */
export function newlyEarned(before: readonly Completion[], added: Completion): Badge[] {
  const had = new Set(earnedBadges(before).map((b) => b.id));
  return earnedBadges([...before, added]).filter((b) => !had.has(b.id));
}

export type WeekDay = { date: string; label: string; explored: boolean; isToday: boolean };

const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

/** Monday to Sunday of this week, marking the days with at least one mission. */
export function thisWeek(today: string, completions: readonly Completion[]): WeekDay[] {
  const explored = new Set(completions.map((c) => c.completed_on));
  const monday = weekStart(today);
  return DAY_LABELS.map((label, i) => {
    const d = new Date(`${monday}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    const date = d.toISOString().slice(0, 10);
    return { date, label, explored: explored.has(date), isToday: daysBetween(date, today) === 0 };
  });
}

/** Kind words only. A missed day is never mentioned. */
export function weekMessage(days: readonly WeekDay[]): string {
  const count = days.filter((d) => d.explored).length;
  if (count === 0) return "A new week to explore! 🌱";
  if (count === 1) return "You explored 1 day this week 🌱";
  return `You explored ${count} days this week 🌱`;
}
