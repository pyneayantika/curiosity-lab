#!/usr/bin/env node
// Moves the species list between content/species.json and a spreadsheet (CSV), for expert review.
//
//   node scripts/species-csv.mjs export > species-review.csv
//   node scripts/species-csv.mjs import species-review.csv
//
// Each fact has one source column and one page-or-link column; the safety reason has two of each.
// "checked_by" and "checked_on" apply to every fact in the row. Status is draft, owner_checked or verified.
// Import merges by id (rows replace matching species and add new ones) and makes "related" links two-way.
// Run `npm test` afterwards: tests refuse any verified row that is missing a source or a checker.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const JSON_PATH = process.env.SPECIES_JSON ?? fileURLToPath(new URL("../content/species.json", import.meta.url));
const STATUSES = ["draft", "owner_checked", "verified"];
const FACT_COLUMNS = [1, 2, 3].flatMap((n) => [`fact_${n}`, `fact_${n}_source`, `fact_${n}_page_or_url`]);
const COLUMNS = [
  "id", "common_name", "scientific_name", "marathi_name", "hindi_name", "kind",
  ...FACT_COLUMNS,
  "risky_to_touch", "risk_reason", "risk_source_1", "risk_page_or_url_1", "risk_source_2", "risk_page_or_url_2",
  "related_ids", "origin", "status", "checked_by", "checked_on",
];

const quote = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
const yes = (v) => /^(yes|y|true|1|✓)$/i.test(v.trim());
const orNull = (v) => (v.trim() ? v.trim() : null);

function toRow(s) {
  const r = {
    id: s.id, common_name: s.common_name, scientific_name: s.scientific_name,
    marathi_name: s.local_names.mr ?? "", hindi_name: s.local_names.hi ?? "", kind: s.kind,
    risky_to_touch: s.risk ? "yes" : "no", risk_reason: s.risk_reason?.text ?? "",
    related_ids: s.related.join("; "), origin: s.review.origin, status: s.review.status,
    checked_by: s.review.reviewed_by ?? "", checked_on: s.review.reviewed_on ?? "",
  };
  [0, 1, 2].forEach((i) => {
    const f = s.facts[i];
    r[`fact_${i + 1}`] = f?.text ?? "";
    r[`fact_${i + 1}_source`] = f?.sources[0]?.source ?? "";
    r[`fact_${i + 1}_page_or_url`] = f?.sources[0]?.page_or_url ?? "";
  });
  [0, 1].forEach((i) => {
    r[`risk_source_${i + 1}`] = s.risk_reason?.sources[i]?.source ?? "";
    r[`risk_page_or_url_${i + 1}`] = s.risk_reason?.sources[i]?.page_or_url ?? "";
  });
  return COLUMNS.map((c) => quote(String(r[c] ?? ""))).join(",");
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

function fromRow(r) {
  const checkedBy = orNull(r.checked_by);
  const checkedOn = orNull(r.checked_on);
  const sources = (pairs) =>
    pairs.filter(([s, p]) => s.trim() && p.trim()).map(([s, p]) => ({ source: s.trim(), page_or_url: p.trim() }));
  const fact = (text, srcs) => ({ text: text.trim(), sources: srcs, checked_by: checkedBy, checked_on: checkedOn });
  const status = (r.status || "draft").trim();
  if (!STATUSES.includes(status)) throw new Error(`${r.id}: status must be one of ${STATUSES.join(", ")}`);
  const risky = yes(r.risky_to_touch);
  return {
    id: r.id.trim(), common_name: r.common_name.trim(), scientific_name: r.scientific_name.trim(),
    local_names: { mr: orNull(r.marathi_name), hi: orNull(r.hindi_name) }, kind: r.kind.trim(),
    facts: [1, 2, 3]
      .filter((n) => r[`fact_${n}`].trim())
      .map((n) => fact(r[`fact_${n}`], sources([[r[`fact_${n}_source`], r[`fact_${n}_page_or_url`]]]))),
    risk: risky,
    risk_reason: risky && r.risk_reason.trim()
      ? fact(r.risk_reason, sources([[r.risk_source_1, r.risk_page_or_url_1], [r.risk_source_2, r.risk_page_or_url_2]]))
      : null,
    related: r.related_ids.split(/[;,]/).map((x) => x.trim()).filter(Boolean),
    review: { status, origin: r.origin.trim() || "Owner list", reviewed_by: checkedBy, reviewed_on: checkedOn },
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
