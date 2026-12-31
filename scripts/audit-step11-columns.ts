// Read-only audit of the same merged rows used by MasterSheet; never writes clinical content.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { redesignFor } from "../src/lib/masterTemplate";
import { buildRows } from "../src/components/Step11Matrix";
import { splitDdx } from "../src/lib/ddxTiers";
import { completeDiagnosticRows, finishDiagnosticRows, mergeManagement } from "../src/lib/mergedManagement";
import { missingManagementColumns } from "../src/lib/managementCoverage";
import type { Presentation } from "../src/lib/presentations";

const paths = new Map<number, string>();
for (const dir of ["cardio", "pres"]) for (const name of readdirSync(`src/data/${dir}`)) if (/^\d+\.json$/.test(name)) paths.set(Number(name.slice(0, -5)), `src/data/${dir}/${name}`);
const counts: Record<string, number> = {};
const inventory: { number: number; title: string; condition: string; tier: string; missing: string[] }[] = [];
let sheets = 0, rows = 0, complete = 0;
for (const [number, path] of paths) {
  const p = { ...JSON.parse(readFileSync(path, "utf8")), number } as Presentation;
  const r = redesignFor(p);
  if (!r) continue;
  sheets++;
  const diagnostic = finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: r.derived ? p.conditionMgmt : [] } as Parameters<typeof buildRows>[0], splitDdx)), p);
  const merged = mergeManagement(diagnostic, r.treatment);
  for (const row of merged.rows) {
    if (row.tier === "masquerade") continue;
    rows++;
    const missing = missingManagementColumns(row);
    if (!missing.length) complete++;
    for (const field of missing) counts[field] = (counts[field] ?? 0) + 1;
    if (missing.length) inventory.push({ number, title: p.presentation, condition: row.condition, tier: row.tier, missing });
  }
}
const summary = { date: "2026-12-27", sheets, rows, complete, incomplete: inventory.length, counts, note: "Packaged effective MasterSheet rows, before variant consolidation; no saved presentation bodies existed at the current Cloud query. Presence is not clinical verification; fallback disposition text is not individually verified. Masquerades excluded." };
if (process.argv.includes("--write")) writeFileSync("docs/audits/step11-columns-20261227.json", JSON.stringify({ ...summary, inventory }, null, 1) + "\n");
console.log(JSON.stringify(summary));