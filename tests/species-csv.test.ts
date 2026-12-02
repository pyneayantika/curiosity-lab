import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { speciesSchema } from "@/lib/content/schema";

const root = join(__dirname, "..");
const script = join(root, "scripts", "species-csv.mjs");

function workspace() {
  const dir = mkdtempSync(join(tmpdir(), "species-csv-"));
  const json = join(dir, "species.json");
  copyFileSync(join(root, "content", "species.json"), json);
  return { dir, json, env: { ...process.env, SPECIES_JSON: json } };
}

const run = (args: string[], env: NodeJS.ProcessEnv) => execFileSync("node", [script, ...args], { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

describe("species review spreadsheet", () => {
  it("export then import changes nothing", () => {
    const w = workspace();
    const csv = join(w.dir, "review.csv");
    writeFileSync(csv, run(["export"], w.env));
    run(["import", csv], w.env);
    expect(readFileSync(w.json, "utf8")).toBe(readFileSync(join(root, "content", "species.json"), "utf8"));
  });

  it("imports an expert's sources and verified status", () => {
    const w = workspace();
    const csv = join(w.dir, "review.csv");
    const lines = run(["export"], w.env).trim().split("\n");
    const header = lines[0]!.split(",");
    const row = new Map(header.map((h) => [h, ""]));
    const set = (k: string, v: string) => row.set(k, v);
    set("id", "test-sparrow"); set("common_name", "Test sparrow"); set("scientific_name", "Passer test"); set("kind", "bird");
    set("fact_1", "Sparrows like to live near people."); set("fact_1_source", "The Book of Indian Birds"); set("fact_1_page_or_url", "p. 1");
    set("risky_to_touch", "no"); set("origin", "Owner list"); set("status", "verified");
    set("checked_by", "Naturalist"); set("checked_on", "2026-12-05");
    writeFileSync(csv, `${header.join(",")}\n${header.map((h) => row.get(h)).join(",")}\n`);
    run(["import", csv], w.env);
    const added = JSON.parse(readFileSync(w.json, "utf8")).find((s: { id: string }) => s.id === "test-sparrow");
    expect(speciesSchema.safeParse(added).success).toBe(true);
    expect(added.facts[0].sources).toEqual([{ source: "The Book of Indian Birds", page_or_url: "p. 1" }]);
    expect(added.review.status).toBe("verified");
  });

  it("a verified row with no source is refused by the content rules", () => {
    const w = workspace();
    const csv = join(w.dir, "review.csv");
    const [header, first] = run(["export"], w.env).trim().split("\n");
    writeFileSync(csv, `${header}\n${first!.replace(",owner_checked,", ",verified,")}\n`);
    run(["import", csv], w.env);
    const sparrow = JSON.parse(readFileSync(w.json, "utf8"))[0];
    const result = speciesSchema.safeParse(sparrow);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.message).join()).toMatch(/needs 1 source/);
  });

  it("rejects an unknown status", () => {
    const w = workspace();
    const csv = join(w.dir, "review.csv");
    const [header, first] = run(["export"], w.env).trim().split("\n");
    writeFileSync(csv, `${header}\n${first!.replace(",owner_checked,", ",approved,")}\n`);
    expect(() => run(["import", csv], w.env)).toThrow();
  });
});
