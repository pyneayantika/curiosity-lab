import { describe, expect, it } from "vitest";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { WARMUP } from "@/lib/content/warmup";
import { journalEntries } from "@/lib/kid/journal";
import { earnedBadges, newlyEarned, type Completion } from "@/lib/play/badges";

const done = (spark_id: string, completed_on = "2026-12-02"): Completion => ({ spark_id, completed_on });
const ids = (c: Completion[]) => earnedBadges(c).map((b) => b.id);

describe("warm-up mission (Become a Nature Explorer)", () => {
  it("is a real find: it earns First Find", () => {
    expect(newlyEarned([], done(WARMUP.id)).map((b) => b.id)).toEqual(["first-find"]);
  });

  it("does not count towards Spark-based badges", () => {
    const sixSparks = ALL_SPARKS.slice(0, 6).map((s, i) => done(s.id, `2026-12-0${i + 1}`));
    expect(ids([...sixSparks, done(WARMUP.id)])).not.toContain("seven-discoveries");
    expect(ids([...sixSparks, done(ALL_SPARKS[6]!.id, "2026-12-07")])).toContain("seven-discoveries");
  });

  it("does not stop the first Spark from earning its own badges", () => {
    const after = newlyEarned([done(WARMUP.id, "2026-12-01")], done("leaf-detectives", "2026-12-02")).map((b) => b.id);
    expect(after).toEqual(["leaf-detective"]);
  });
});

describe("tomorrow's mystery teasers", () => {
  it("every Spark has a short teaser", () => {
    for (const s of ALL_SPARKS) {
      expect(s.teaser.length, s.id).toBeGreaterThan(10);
      expect(s.teaser.length, s.id).toBeLessThanOrEqual(90);
    }
  });

  it("never uses banned or pressuring words", () => {
    const text = ALL_SPARKS.map((s) => s.teaser.toLowerCase()).join(" ");
    for (const word of ["safe to", "edible", "touch", "eat", "hurry", "don't miss", "streak", "lose"]) {
      expect(text, word).not.toMatch(new RegExp(`\\b${word}\\b`));
    }
  });

  it("hints at the next day's Spark", () => {
    const hint: Record<string, RegExp> = {
      "sparrow-chatter": /bird.*dust/i,
      "bee-and-hibiscus": /red flower/i,
      "ant-highways": /trail/i,
      "night-sounds": /dark/i,
      "leaf-detectives": /leaf detectives/i,
    };
    ALL_SPARKS.forEach((spark, i) => {
      const next = ALL_SPARKS[(i + 1) % ALL_SPARKS.length]!;
      const pattern = hint[next.id];
      if (pattern) expect(spark.teaser, `${spark.id} -> ${next.id}`).toMatch(pattern);
    });
  });
});

describe("field journal", () => {
  it("lists finds newest first with titles, including the warm-up", () => {
    const entries = journalEntries([done(WARMUP.id, "2026-12-01"), done("leaf-detectives", "2026-12-02")]);
    expect(entries.map((e) => e.title)).toEqual(["The Leaf Detectives", WARMUP.title]);
    expect(entries[0]?.emoji).toBe("🍃");
  });

  it("skips finds for content that no longer exists", () => {
    expect(journalEntries([done("retired-spark")])).toEqual([]);
  });
});
