#!/usr/bin/env node
// Moves the species list between content/species.json and a spreadsheet (CSV), for human review.
//
//   node scripts/species-csv.mjs export > species-review.csv
//   node scripts/species-csv.mjs import species-review.csv
//
// Import merges by id: rows in the CSV replace matching species and add new ones.
// "related" links are made two-way automatically. Run `npm test` afterwards to check everything.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const JSON_PATH = fileURLToPath(new URL("../content/species.json", import.meta.url));
const COLUMNS = [
  "id", "common_name", "scientific_name", "marathi_name", "hindi_name", "kind",
  "fact_1", "fact_2", "fact_3", "risky_to_touch", "risk_reason", "related_ids",
  "source", "reviewed", "reviewed_by",
];

const quote = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);

function toRow(s) {
  const r = {
    id: s.id, common_name: s.common_name, scientific_name: s.scientific_name,
    marathi_name: s.local_names.mr ?? "", hindi_name: s.local_names.hi ?? "", kind: s.kind,
    fact_1: s.facts[0] ?? "", fact_2: s.facts[1] ?? "", fact_3: s.facts[2] ?? "",
    risky_to_touch: s.risk ? "yes" : "no", risk_reason: s.risk_reason ?? "",
    related_ids: s.related.join("; "), source: s.review.source,
    reviewed: s.review.status === "reviewed" ? "yes" : "no", reviewed_by: s.review.reviewed_by ?? "",
  };
  return COLUMNS.map((c) => quote(String(r[c]))).join(",");
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const yes = (v) => /^(yes|y|true|1|✓)$/i.test(v.trim());
const orNull = (v) => (v.trim() ? v.trim() : null);

function fromRow(r) {
  return {
    id: r.id.trim(), common_name: r.common_name.trim(), scientific_name: r.scientific_name.trim(),
    local_names: { mr: orNull(r.marathi_name), hi: orNull(r.hindi_name) }, kind: r.kind.trim(),
    facts: [r.fact_1, r.fact_2, r.fact_3].map((f) => f.trim()).filter(Boolean),
    risk: yes(r.risky_to_touch), risk_reason: yes(r.risky_to_touch) ? orNull(r.risk_reason) : null,
    related: r.related_ids.split(/[;,]/).map((x) => x.trim()).filter(Boolean),
    review: {
      status: yes(r.reviewed) ? "reviewed" : "draft",
      source: r.source.trim() || "Owner list",
      reviewed_by: yes(r.reviewed) ? orNull(r.reviewed_by) : null,
    },
  };
}

const [command, file] = process.argv.slice(2);
const species = JSON.parse(readFileSync(JSON_PATH, "utf8"));

if (command === "export") {
  process.stdout.write([COLUMNS.join(","), ...species.map(toRow)].join("\n") + "\n");
} else if (command === "import" && file) {
  const [header, ...body] = parseCsv(readFileSync(file, "utf8").replace(/^﻿/, ""));
  const missing = COLUMNS.filter((c) => !header.map((h) => h.trim()).includes(c));
  if (missing.length) {
    console.error(`Missing columns: ${missing.join(", ")}`);
    process.exit(1);
  }
  const byId = new Map(species.map((s) => [s.id, s]));
  for (const cells of body) {
    const r = Object.fromEntries(header.map((h, i) => [h.trim(), cells[i] ?? ""]));
    if (r.id?.trim()) byId.set(r.id.trim(), fromRow(r));
  }
  for (const s of byId.values()) {
    for (const id of s.related) {
      const other = byId.get(id);
      if (other && !other.related.includes(s.id)) other.related.push(s.id);
    }
  }
  const merged = [...byId.values()].map((s) => ({ ...s, related: [...new Set(s.related)].sort() }));
  writeFileSync(JSON_PATH, JSON.stringify(merged, null, 2) + "\n");
  console.error(`Imported ${body.length} rows. Now run: npm test`);
} else {
  console.error("Usage: species-csv.mjs export | import <file.csv>");
  process.exit(1);
}
