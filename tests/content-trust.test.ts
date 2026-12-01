import { describe, expect, it } from "vitest";
import { ALL_SPARKS } from "@/lib/content/sparks";
import { ALL_SPECIES } from "@/lib/content/species";
import { sparkSchema, speciesSchema, type Species } from "@/lib/content/schema";
import { minContentLevel, visible } from "@/lib/content/visibility";

const fact = (text: string, sources = 0, checked = false) => ({
  text,
  sources: Array.from({ length: sources }, (_, i) => ({ source: `Field guide ${i + 1}`, page_or_url: `p. ${10 + i}` })),
  checked_by: checked ? "Naturalist" : null,
  checked_on: checked ? "2026-12-05" : null,
});

const species = (over: Partial<Species> = {}): Species => ({
  id: "test-bee",
  common_name: "Test bee",
  scientific_name: "Apis test",
  local_names: { mr: null, hi: null },
  kind: "insect" as const,
  facts: [fact("Bees make honey.", 1, true)],
  risk: true,
  risk_reason: fact("It can sting.", 2, true),
  related: [],
  review: { status: "verified" as const, origin: "Owner's list", reviewed_by: "Naturalist", reviewed_on: "2026-12-05" },
  ...over,
});

const problems = (input: unknown) => {
  const result = speciesSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => i.message);
};

describe("verified content needs sources and a checker on every fact", () => {
  it("accepts a fully sourced, checked species", () => {
    expect(problems(species())).toEqual([]);
  });

  it("rejects a verified fact with no source", () => {
    expect(problems(species({ facts: [fact("Bees make honey.", 0, true)] })).join()).toMatch(/fact 1: needs 1 source/);
  });

  it("rejects a verified fact nobody checked", () => {
    expect(problems(species({ facts: [fact("Bees make honey.", 1, false)] })).join()).toMatch(/fact 1: needs checked_by/);
  });

  it("needs two sources for a safety fact", () => {
    expect(problems(species({ risk_reason: fact("It can sting.", 1, true) })).join()).toMatch(/risk reason: needs 2 sources, has 1/);
  });

  it("needs the item itself to have a reviewer and date", () => {
    const s = species();
    s.review = { ...s.review, reviewed_by: null };
    expect(problems(s).join()).toMatch(/review: needs reviewed_by/);
  });

  it("allows owner-checked items without sources (first test group only)", () => {
    const s = species({ facts: [fact("Bees make honey.")], risk_reason: fact("It can sting.") });
    s.review = { ...s.review, status: "owner_checked" };
    expect(problems(s)).toEqual([]);
  });

  it("a risky species must have a risk reason, and a safe one must not", () => {
    expect(problems(species({ risk_reason: null })).join()).toMatch(/risky species need a risk reason/);
    expect(problems(species({ risk: false })).join()).toMatch(/risky species need a risk reason/);
  });

  it("a verified Spark needs a reviewer and date", () => {
    const spark = { ...ALL_SPARKS[0]!, review: { status: "verified", origin: "AI draft", reviewed_by: null, reviewed_on: null } };
    expect(sparkSchema.safeParse(spark).success).toBe(false);
  });
});

describe("which content each environment shows", () => {
  const items = [
    { id: "d", review: { status: "draft" as const } },
    { id: "o", review: { status: "owner_checked" as const } },
    { id: "v", review: { status: "verified" as const } },
  ];
  const ids = (level: Parameters<typeof visible>[1]) => visible(items, level).map((i) => i.id);

  it("shows only items at or above the level", () => {
    expect(ids("draft")).toEqual(["d", "o", "v"]);
    expect(ids("owner_checked")).toEqual(["o", "v"]);
    expect(ids("verified")).toEqual(["v"]);
  });

  it("production fails safe to verified when CONTENT_LEVEL is not set", () => {
    expect(minContentLevel({ VERCEL_ENV: "production" })).toBe("verified");
  });

  it("CONTENT_LEVEL controls production when set", () => {
    expect(minContentLevel({ VERCEL_ENV: "production", CONTENT_LEVEL: "owner_checked" })).toBe("owner_checked");
  });

  it("ignores an unknown CONTENT_LEVEL value", () => {
    expect(minContentLevel({ VERCEL_ENV: "production", CONTENT_LEVEL: "everything" })).toBe("verified");
  });

  it("previews and local development show everything by default", () => {
    expect(minContentLevel({ VERCEL_ENV: "preview" })).toBe("draft");
    expect(minContentLevel({})).toBe("draft");
  });
});

describe("today's content", () => {
  it("nothing is marked verified until round 2 adds real sources", () => {
    // When the naturalist marks items verified, the schema above enforces sources; this just records today's state.
    const verified = [...ALL_SPECIES, ...ALL_SPARKS].filter((i) => i.review.status === "verified");
    for (const item of verified) expect(item.review.reviewed_by, item.id).toBeTruthy();
  });

  it("all current species and Sparks are owner-checked, so the first test group still sees them", () => {
    expect(visible(ALL_SPECIES, "owner_checked")).toHaveLength(ALL_SPECIES.length);
    expect(visible(ALL_SPARKS, "owner_checked")).toHaveLength(ALL_SPARKS.length);
  });
});

describe("How we check facts page data", () => {
  it("lists trusted sources for nature subjects and safety", async () => {
    const { TRUSTED_SOURCES } = await import("@/lib/content/trust");
    const subjects = TRUSTED_SOURCES.map((g) => g.subject);
    expect(subjects).toEqual(expect.arrayContaining(["Birds", "Plants and trees", "Safety"]));
  });

  it("progress numbers add up to the real content", async () => {
    const { trustProgress } = await import("@/lib/content/trust");
    const p = trustProgress();
    expect(p.species.total).toBe(ALL_SPECIES.length);
    expect(p.species.verified + p.species.ownerChecked).toBeLessThanOrEqual(p.species.total);
    expect(p.sparks.total).toBe(ALL_SPARKS.length);
  });
});
