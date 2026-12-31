// Importer for owner-uploaded Step 11 table files (31 Dec 2026). Stage 1: Batch 05 pass 06 only —
// a medicine and adult dose that already stand in the same row's own management wording are copied into
// that row's empty medicine cells. Dry-run by default; never writes over a filled cell; one row at a time by rowKey.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { needs, recordedAppends, type WriteOp } from "./fill-step11";
import { crossReferenceText } from "../src/lib/managementCoverage";
import { clinicalIdentity } from "../src/lib/clinicalMatching";
import type { Presentation } from "../src/lib/presentations";

const LOG = "drafts/step11-uploads/batch05/PASS_06_CHANGE_LOG.csv";
export const UPLOAD_AUDIT = "docs/audits/step11-upload-import-20261231.json";
const SOURCE = "Copied on 31 Dec 2026 from this row's own initial management wording (owner upload, Batch 05 pass 06); the dose was already on the sheet and has not been independently re-verified; clinician review still required.";
const BRANDS = /\b(Panadol|Panadeine|Nurofen|Voltaren|Celebrex|Endone|Tramal|Lyrica)\b/i;

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []; let cell = "", row: string[] = [], quoted = false;
  const t = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (quoted) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift() ?? [];
  return rows.filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}
const squash = (s: string) => s.toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
/** The dose with any trailing audience words removed, for an exact look-up in the row's own management text. */
export const doseCore = (dose: string) => squash(dose).replace(/\s+in adults\.?$/, "").replace(/\.$/, "");

export type Pair = { number: number; condition: string; medication: string; dose: string };
export function pairs(log: Record<string, string>[]): Pair[] {
  const by = new Map<string, Pair>();
  for (const r of log) {
    const key = `${r["Source number"]}|${r["Row"]}|${r["Condition"]}`;
    const p = by.get(key) ?? by.set(key, { number: Number(r["Source number"]), condition: r["Condition"] ?? "", medication: "", dose: "" }).get(key)!;
    if (r["Column"] === "Medication") p.medication = (r["Added text"] ?? "").trim();
    if (r["Column"] === "Adult dose") p.dose = (r["Added text"] ?? "").trim();
  }
  return [...by.values()];
}
/** Decide one pair against the sheet as it stands now. */
export function decide(p: Presentation, pair: Pair): { rowKey: string } | { skip: string } {
  if (!pair.medication || !pair.dose) return { skip: "medicine or dose missing in the upload" };
  if (BRANDS.test(pair.medication + pair.dose)) return { skip: "brand name" };
  if (crossReferenceText(pair.medication) || crossReferenceText(pair.dose)) return { skip: "cross-reference wording" };
  const id = clinicalIdentity(pair.condition);
  const matches = needs(p).filter(n => clinicalIdentity(n.condition) === id);
  if (matches.length > 1) return { skip: "more than one row of this name; not guessed" };
  const need = matches[0];
  if (!need) return { skip: "row not found or already complete" };
  if (need.tier === "masquerade") return { skip: "masquerade row: no treatment added" };
  if (!need.need.includes("medicine")) return { skip: "medicine cells already filled" };
  const own = (p.template?.ddxRows ?? []).filter(r => clinicalIdentity(r.condition) === id).map(r => squash(r.management ?? ""));
  if (!own.some(m => m.includes(squash(pair.medication)) && m.includes(doseCore(pair.dose)))) return { skip: "medicine and dose not found word for word in this row's own management" };
  return { rowKey: need.rowKey };
}
const path = (n: number) => { const f = String(n).padStart(4, "0"); return existsSync(`src/data/cardio/${f}.json`) ? `src/data/cardio/${f}.json` : `src/data/pres/${f}.json`; };

if (import.meta.main) {
  const write = process.argv.includes("--write");
  const all = pairs(parseCsv(readFileSync(LOG, "utf8")));
  const sheets: Record<string, { path: string; preSha256: string; ops: WriteOp[]; added: { condition: string; rowKey: string; medication: string; dose: string }[] }> = {};
  const skipped: { number: number; condition: string; reason: string }[] = [];
  for (const n of [...new Set(all.map(x => x.number))].sort((a, b) => a - b)) {
    const file = path(n); if (!existsSync(file)) { for (const x of all.filter(y => y.number === n)) skipped.push({ number: n, condition: x.condition, reason: "sheet file not found" }); continue; }
    const before = readFileSync(file, "utf8"), p = { ...JSON.parse(before), number: n } as Presentation;
    const items: Record<string, string>[] = [], added: { condition: string; rowKey: string; medication: string; dose: string }[] = [];
    for (const x of all.filter(y => y.number === n)) {
      const d = decide(p, x);
      if ("skip" in d) { skipped.push({ number: n, condition: x.condition, reason: d.skip }); continue; }
      if (added.some(a => a.rowKey === d.rowKey)) { skipped.push({ number: n, condition: x.condition, reason: "row already taken in this run" }); continue; }
      items.push({ condition: x.condition, rowKey: d.rowKey, medication: x.medication, medicines: x.dose, sideEffects: "", contraindications: "", managementSource: SOURCE });
      added.push({ condition: x.condition, rowKey: d.rowKey, medication: x.medication, dose: x.dose });
    }
    if (!items.length) continue;
    const out = recordedAppends(before, [["conditionMgmt", items]]);
    sheets[n] = { path: file, preSha256: createHash("sha256").update(before).digest("hex"), ops: out.ops, added };
    if (write) writeFileSync(file, out.text);
  }
  const rows = Object.values(sheets).reduce((a, s) => a + s.added.length, 0);
  const reasons: Record<string, number> = {}; for (const s of skipped) reasons[s.reason] = (reasons[s.reason] ?? 0) + 1;
  const audit = { date: "2026-12-31", scope: "Part 1 Step 11; owner upload Batch 05 pass 06 only (medicine and adult dose already written in the same row's management). Side effects and cautions are left empty for a later checked pass.", totals: { pairsInUpload: all.length, rowsFilled: rows, cellsFilled: rows * 2, sheets: Object.keys(sheets).length, skipped: skipped.length }, skipReasons: reasons, sheets, skipped };
  if (write) writeFileSync(UPLOAD_AUDIT, JSON.stringify(audit, null, 1) + "\n");
  console.log(JSON.stringify({ mode: write ? "write" : "dry-run", ...audit.totals, skipReasons: reasons }));
}
