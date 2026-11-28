import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { ALL_SPECIES, findSpecies } from "@/lib/content/species";
import { needsSafetyLine } from "@/lib/content/today";
import { showDrafts, visible } from "@/lib/content/visibility";

/** Phrases the AI rules ban (docs/ai-safety.md section 4). Content must not use them either. */
const BANNED_PHRASES = ["safe to eat", "edible", "you can touch", "pick it up", "harmless", "safe to touch"];
/** Missions are real-world actions: never ask a child to touch, hold, catch or eat anything. */
const BANNED_MISSION_WORDS = /\b(touch|hold|catch|pick|eat|taste|feed|climb|chase)\b/i;
/** Read aloud at 0.9 speed, this is roughly 60 to 90 seconds. */
const STORY_WORDS = { min: 130, max: 230 };

const allText = (...parts: string[]) => parts.join(" ").toLowerCase();

describe("species.json", () => {
  it("has about 100 species with unique ids", () => {
    expect(ALL_SPECIES.length).toBeGreaterThanOrEqual(90);
    expect(new Set(ALL_SPECIES.map((s) => s.id)).size).toBe(ALL_SPECIES.length);
  });

  it("links only to species that exist, and links both ways", () => {
    for (const s of ALL_SPECIES) {
      for (const id of s.related) {
        const other = findSpecies(id);
        expect(other, `${s.id} -> ${id}`).toBeDefined();
        expect(other?.related, `${id} should link back to ${s.id}`).toContain(s.id);
      }
    }
  });

  it("gives a reason for every risky species, and none for safe ones", () => {
    for (const s of ALL_SPECIES) {
      expect(s.risk ? s.risk_reason : null, s.id).toBe(s.risk_reason);
      if (s.risk) expect(s.risk_reason, s.id).toBeTruthy();
    }
  });

  it("flags species that sting, bite or are poisonous as risky", () => {
    for (const id of ["indian-honey-bee", "hairy-caterpillar", "spectacled-cobra", "scorpion", "wild-mushroom", "oleander", "crown-flower", "lantana", "datura"]) {
      expect(findSpecies(id)?.risk, id).toBe(true);
    }
  });

  it("never uses banned phrases in facts", () => {
    for (const s of ALL_SPECIES) {
      const text = allText(...s.facts);
      for (const phrase of BANNED_PHRASES) expect(text, `${s.id}: "${phrase}"`).not.toContain(phrase);
    }
  });
});

describe("Sparks", () => {
  it("has a file for each of the first 14 days, all imported", () => {
    const files = readdirSync(join(__dirname, "..", "content", "sparks")).filter((f) => f.endsWith(".json"));
    expect(ALL_SPARKS.length).toBe(files.length);
    expect(ALL_SPARKS.map((s) => s.day)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    expect(new Set(ALL_SPARKS.map((s) => s.id)).size).toBe(ALL_SPARKS.length);
  });

  it.each(ALL_SPARKS.map((s) => [s.id, s] as const))("%s: story length fits 60 to 90 seconds", (_id, spark) => {
    const words = spark.story.join(" ").split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThanOrEqual(STORY_WORDS.min);
    expect(words).toBeLessThanOrEqual(STORY_WORDS.max);
  });

  it.each(ALL_SPARKS.map((s) => [s.id, s] as const))("%s: links only to species in species.json", (_id, spark) => {
    for (const id of spark.related_species) expect(findSpecies(id), id).toBeDefined();
  });

  it.each(ALL_SPARKS.map((s) => [s.id, s] as const))("%s: mission is look-only and safe", (_id, spark) => {
    expect(spark.mission).not.toMatch(BANNED_MISSION_WORDS);
    const text = allText(spark.mission, spark.wonder_question, ...spark.story);
    for (const phrase of BANNED_PHRASES) expect(text, phrase).not.toContain(phrase);
  });

  it("shows the safety line whenever a Spark involves a risky species", () => {
    for (const spark of ALL_SPARKS) {
      const risky = spark.related_species.some((id) => findSpecies(id)?.risk);
      expect(needsSafetyLine(spark), spark.id).toBe(risky);
    }
    expect(needsSafetyLine(ALL_SPARKS.find((s) => s.id === "bee-and-hibiscus")!)).toBe(true);
    expect(needsSafetyLine(ALL_SPARKS.find((s) => s.id === "sparrow-chatter")!)).toBe(false);
  });
});

describe("review gate", () => {
  const items = [
    { id: "a", review: { status: "draft" as const } },
    { id: "b", review: { status: "reviewed" as const } },
  ];

  it("live app shows only reviewed content", () => {
    expect(showDrafts("production")).toBe(false);
    expect(visible(items, showDrafts("production")).map((i) => i.id)).toEqual(["b"]);
  });

  it("previews and local development also show drafts", () => {
    expect(showDrafts("preview")).toBe(true);
    expect(showDrafts(undefined)).toBe(true);
    expect(visible(items, true).map((i) => i.id)).toEqual(["a", "b"]);
  });
});
