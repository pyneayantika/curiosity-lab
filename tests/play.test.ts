import { describe, expect, it } from "vitest";
import { ALL_SPARKS } from "@/lib/content/sparks";
import {
  ALL_BADGES,
  earnedBadges,
  newlyEarned,
  thisWeek,
  weekMessage,
  weekStart,
  type Completion,
} from "@/lib/play/badges";

const done = (spark_id: string, completed_on = "2026-12-01"): Completion => ({ spark_id, completed_on });
const ids = (c: Completion[]) => earnedBadges(c).map((b) => b.id);

describe("badges.json", () => {
  it("has unique ids and only names Sparks that exist", () => {
    expect(new Set(ALL_BADGES.map((b) => b.id)).size).toBe(ALL_BADGES.length);
    const sparkIds = new Set(ALL_SPARKS.map((s) => s.id));
    for (const badge of ALL_BADGES) {
      if (badge.rule.type === "sparks") {
        for (const id of badge.rule.spark_ids) expect(sparkIds.has(id), `${badge.id} -> ${id}`).toBe(true);
        expect(badge.rule.count).toBeLessThanOrEqual(badge.rule.spark_ids.length);
      }
      if (badge.rule.type === "distinct_missions") {
        expect(badge.rule.count).toBeLessThanOrEqual(ALL_SPARKS.length);
      }
    }
  });

  it("never mentions points, scores, ranks or losing", () => {
    const text = ALL_BADGES.map((b) => `${b.name} ${b.hint}`).join(" ").toLowerCase();
    for (const word of ["point", "score", "rank", "lose", "lost", "fail", "wrong", "streak"]) {
      expect(text).not.toContain(word);
    }
  });
});

describe("earnedBadges", () => {
  it("gives nothing before any mission", () => {
    expect(ids([])).toEqual([]);
  });

  it("gives First Find and Leaf Detective for the first Spark", () => {
    expect(ids([done("leaf-detectives")])).toEqual(["first-find", "leaf-detective"]);
  });

  it("needs 2 of the 3 bird missions for Bird Listener", () => {
    expect(ids([done("sparrow-chatter")])).not.toContain("bird-listener");
    expect(ids([done("sparrow-chatter"), done("clever-crow", "2026-12-02")])).toContain("bird-listener");
  });

  it("does not count the same mission twice towards a badge", () => {
    expect(ids([done("sparrow-chatter"), done("sparrow-chatter", "2026-12-08")])).not.toContain("bird-listener");
  });

  it("gives Three-Day Explorer for 3 days in one Monday-to-Sunday week only", () => {
    const sameWeek = [done("leaf-detectives", "2026-11-30"), done("sparrow-chatter", "2026-12-02"), done("ant-highways", "2026-12-06")];
    expect(ids(sameWeek)).toContain("three-day-explorer");
    const twoWeeks = [done("leaf-detectives", "2026-12-05"), done("sparrow-chatter", "2026-12-06"), done("ant-highways", "2026-12-07")];
    expect(ids(twoWeeks)).not.toContain("three-day-explorer");
  });

  it("gives Nature Champion only for all 14 missions", () => {
    const all = ALL_SPARKS.map((s, i) => done(s.id, `2026-12-${String(i + 1).padStart(2, "0")}`));
    expect(ids(all.slice(0, 13))).not.toContain("nature-champion");
    expect(ids(all)).toContain("nature-champion");
    expect(ids(all)).toHaveLength(ALL_BADGES.length);
  });

  it("never takes a badge away when more missions are added", () => {
    const history: Completion[] = [];
    let previous = new Set<string>();
    ALL_SPARKS.forEach((s, i) => {
      history.push(done(s.id, `2026-12-${String(i + 1).padStart(2, "0")}`));
      const now = new Set(ids(history));
      for (const id of previous) expect(now.has(id), id).toBe(true);
      previous = now;
    });
  });
});

describe("newlyEarned", () => {
  it("reports only the badges this mission unlocked", () => {
    const before = [done("leaf-detectives", "2026-11-30")];
    expect(newlyEarned(before, done("sparrow-chatter", "2026-12-01")).map((b) => b.id)).toEqual([]);
    expect(newlyEarned([...before, done("sparrow-chatter", "2026-12-01")], done("myna-voices", "2026-12-02")).map((b) => b.id))
      .toEqual(["bird-listener", "three-day-explorer"]);
  });
});

describe("week view", () => {
  it("weeks start on Monday", () => {
    expect(weekStart("2026-12-02")).toBe("2026-11-30"); // Wednesday -> Monday
    expect(weekStart("2026-12-06")).toBe("2026-11-30"); // Sunday -> same week
    expect(weekStart("2026-12-07")).toBe("2026-12-07"); // Monday
  });

  it("marks explored days and today", () => {
    const days = thisWeek("2026-12-02", [done("leaf-detectives", "2026-11-30"), done("ant-highways", "2026-12-02")]);
    expect(days.map((d) => d.explored)).toEqual([true, false, true, false, false, false, false]);
    expect(days.find((d) => d.isToday)?.date).toBe("2026-12-02");
  });

  it("uses only kind words, and never mentions missed days", () => {
    expect(weekMessage(thisWeek("2026-12-02", []))).toBe("A new week to explore! 🌱");
    expect(weekMessage(thisWeek("2026-12-02", [done("a", "2026-11-30")]))).toBe("You explored 1 day this week 🌱");
    expect(weekMessage(thisWeek("2026-12-02", [done("a", "2026-11-30"), done("b", "2026-12-01")]))).toBe(
      "You explored 2 days this week 🌱",
    );
  });
});
