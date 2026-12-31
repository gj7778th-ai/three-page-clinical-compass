// Read-only classified audit of the merged Step 11 rows MasterSheet renders. Never writes clinical content.
// Separates genuinely empty cells from legacy combined regimens and rows where a medicine may not apply.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { redesignFor } from "../src/lib/masterTemplate";
import { buildRows } from "../src/components/Step11Matrix";
import { splitDdx } from "../src/lib/ddxTiers";
import { finishDiagnosticRows, completeDiagnosticRows, mergeManagement } from "../src/lib/mergedManagement";
import { suppliedClinicalText as has, emptyDiagnosticColumns, crossReferenceText } from "../src/lib/managementCoverage";
import type { Presentation } from "../src/lib/presentations";

const NON_DRUG = /\b(refer|referral|ambulance|000|emergency department|surgical|surgery|reassur|supportive|no specific (?:drug|medic|treatment)|not indicated|watchful|observe|physiotherapy|counsel|education|lifestyle|admit|transfer|specialist)\b/i;
const paths = new Map<number, string>();
for (const dir of ["cardio", "pres"]) for (const name of readdirSync(`src/data/${dir}`)) if (/^\d+\.json$/.test(name)) paths.set(Number(name.slice(0, -5)), `src/data/${dir}/${name}`);
const cells: Record<string, number> = {};
const medicine: Record<string, number> = {};
const byTier: Record<string, Record<string, number>> = {};
const crossReferences: Record<string, number> = {};
const perSheet: { number: number; title: string; rows: number; emptyCells: Record<string, number>; medicine: Record<string, number> }[] = [];
const inventory: { number: number; condition: string; rowKey?: string; tier: string; empty: string[]; crossReferences: string[]; medicine: string }[] = [];
let sheets = 0, rows = 0;
const bump = (o: Record<string, number>, k: string) => { o[k] = (o[k] ?? 0) + 1; };
for (const [number, path] of [...paths].sort((a, b) => a[0] - b[0])) {
  const p = { ...JSON.parse(readFileSync(path, "utf8")), number } as Presentation;
  const r = redesignFor(p);
  if (!r) continue;
  sheets++;
  const diagnostic = finishDiagnosticRows(completeDiagnosticRows(p.template?.ddxRows ?? [], buildRows({ ...p, conditionMgmt: r.derived ? p.conditionMgmt : [] } as Parameters<typeof buildRows>[0], splitDdx)), p);
  const sheet = { number, title: p.presentation, rows: 0, emptyCells: {} as Record<string, number>, medicine: {} as Record<string, number> };
  for (const row of mergeManagement(diagnostic, r.treatment).rows) {
    if (row.tier === "masquerade") continue;
    rows++; sheet.rows++;
    const empty = emptyDiagnosticColumns(row);
    const refs = (["features", "discriminator", "tests", "expected", "management", "disposition"] as const).filter(field => crossReferenceText(row[field]));
    for (const field of refs) bump(crossReferences, field);
    const options = row.treatments?.flatMap(t => t.rows) ?? [];
    const note = row.treatments?.some(t => has(t.note));
    const any = (f: "drug" | "dose" | "se" | "caution") => options.some(o => has(o[f]));
    let med: string;
    if (options.length && (["drug", "dose", "se", "caution"] as const).every(f => options.every(o => has(o[f])))) med = "complete";
    else if (any("dose") && !any("drug") && any("se") && any("caution")) med = "legacy-combined-text (displayed; drug name inside dose text)";
    else if (any("drug") || any("dose") || any("se") || any("caution")) med = "partial (some medicine cells genuinely empty)";
    else if ((has(row.management) && NON_DRUG.test(row.management ?? "")) || (note && row.treatments?.some(t => NON_DRUG.test(t.note ?? "")))) med = "none; management text suggests referral or non-drug care (review: may be not applicable)";
    else if (has(row.management) || note) med = "none; management text present, medicine need undetermined";
    else med = "none; no management text at all (genuinely missing)";
    for (const f of empty) { bump(cells, f); bump(sheet.emptyCells, f); bump(byTier[row.tier] ??= {}, f); }
    bump(medicine, med); bump(sheet.medicine, med);
    if (empty.length || med !== "complete") inventory.push({ number, condition: row.condition, rowKey: row.rowKey, tier: row.tier, empty, crossReferences: refs, medicine: med });
  }
  perSheet.push(sheet);
}
const summary = { date: new Date().toISOString().slice(0, 10), scope: "Part 1 master-layout sheets, packaged merged rows as rendered; masquerades excluded", sheets, rows, emptyDiagnosticCells: cells, emptyDiagnosticCellsByTier: byTier, crossReferenceCells: crossReferences, medicineColumns: medicine, note: "Presence is not clinical verification. Initial management includes displayed treatment notes; a note does not fill diagnostic or disposition cells. 'legacy-combined-text' rows show treatment on the page; only the separate Medication cell is empty. Not-applicable is a keyword-based flag for review, not a clinical judgement. Scenario rows and masquerades are outside this count." };
if (process.argv.includes("--write")) writeFileSync(process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1]! : "docs/audits/step11-classified-20261227.json", JSON.stringify({ ...summary, perSheet, inventory }, null, 1) + "\n");
console.log(JSON.stringify(summary, null, 1));
if (process.argv.includes("--small")) console.log(JSON.stringify(perSheet.filter(s => s.rows <= 14 && Object.values(s.emptyCells).reduce((a, b) => a + b, 0) > 0).sort((a, b) => Object.values(a.emptyCells).reduce((x, y) => x + y, 0) - Object.values(b.emptyCells).reduce((x, y) => x + y, 0)).slice(0, 25)));
