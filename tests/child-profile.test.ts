import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AGE_BANDS, AVATARS, childProfileSchema } from "@/lib/children/profile";

const valid = { nickname: "Riya", ageBand: "6-8", avatar: "butterfly" };

describe("childProfileSchema", () => {
  it("accepts a valid profile and trims the nickname", () => {
    const result = childProfileSchema.parse({ ...valid, nickname: "  Riya  " });
    expect(result.nickname).toBe("Riya");
  });

  it("accepts nicknames in Devanagari", () => {
    expect(childProfileSchema.safeParse({ ...valid, nickname: "रिया" }).success).toBe(true);
  });

  it.each([
    ["empty", ""],
    ["only spaces", "   "],
    ["too long", "A".repeat(21)],
    ["a phone number", "9876543210"],
    ["an email", "riya@example.com"],
    ["digits mixed in", "Riya2"],
  ])("rejects a nickname that is %s", (_case, nickname) => {
    expect(childProfileSchema.safeParse({ ...valid, nickname }).success).toBe(false);
  });

  it("rejects an unknown age band or avatar", () => {
    expect(childProfileSchema.safeParse({ ...valid, ageBand: "12-14" }).success).toBe(false);
    expect(childProfileSchema.safeParse({ ...valid, avatar: "dragon" }).success).toBe(false);
  });

  it("rejects any extra field, such as a full name or school", () => {
    expect(childProfileSchema.safeParse({ ...valid, fullName: "Riya Sharma" }).success).toBe(false);
    expect(childProfileSchema.safeParse({ ...valid, school: "Any School" }).success).toBe(false);
  });
});

describe("app lists match the database rules", () => {
  const dir = join(__dirname, "..", "supabase", "migrations");
  const sql = readdirSync(dir)
    .map((file) => readFileSync(join(dir, file), "utf8"))
    .join("\n");

  it("every avatar is allowed by the database", () => {
    for (const avatar of AVATARS) {
      expect(sql).toContain(`'${avatar.id}'`);
    }
  });

  it("every age band is allowed by the database", () => {
    for (const band of AGE_BANDS) {
      expect(sql).toContain(`'${band.id}'`);
    }
  });

  it("every table has Row Level Security enabled", () => {
    const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]);
    expect(tables.length).toBeGreaterThan(0);
    for (const table of tables) {
      expect(sql).toContain(`alter table public.${table} enable row level security`);
    }
  });
});
