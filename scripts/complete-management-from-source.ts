// Development-time, append-only transcription of the SAME sheet's existing matrix actions.
// No model calls, new medical claims, cross-sheet treatment borrowing or dose parsing.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { clinicalIdentity } from "../src/lib/clinicalMatching";
import { masterEligible, MASTER_TEMPLATE_SHEETS } from "../src/lib/masterTemplate";
import type { Presentation } from "../src/lib/presentations";

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export function sourceManagementAdditions(p: Presentation) {
  const covered = new Set((p.conditionMgmt ?? []).map(t => clinicalIdentity(t.condition)));
  const result: Presentation["conditionMgmt"] = [];
  for (const [index, row] of (p.template?.ddxRows ?? []).entries()) {
    const name = clinicalIdentity(row.condition);
    if (row.tier === "masquerade" || !name || !row.management?.trim() || covered.has(name)) continue;
    covered.add(name);
    result.push({ condition: row.condition, initialManagement: row.management, medicines: "", sideEffects: "", contraindications: "", monitoring: "", managementSource: `template.ddxRows[${index}].management (same sheet; existing source text, not independently reverified)` });
  }
  return result;
}

/** Every listed (non-masquerade) condition of a sheet, and those still without any management text. Exact clinical identity only. */
export function managementGaps(effective: Presentation) {
  const names = new Map<string, string>();
  const tiers = new Map<string, string>();
  const d = effective.differentials;
  if (d && !Array.isArray(d)) for (const [tier, list] of [["common", d.common], ["uncommon", d.lessCommon], ["rare", d.rare]] as const) for (const c of list ?? []) { names.set(clinicalIdentity(c), c); tiers.set(clinicalIdentity(c), tier); }
  for (const row of effective.notToBeMissed ?? []) { names.set(clinicalIdentity(row.condition), row.condition); tiers.set(clinicalIdentity(row.condition), "not to be missed"); }
  for (const row of effective.template?.ddxRows ?? []) if (row.tier !== "masquerade") { names.set(clinicalIdentity(row.condition), row.condition); if (!tiers.has(clinicalIdentity(row.condition))) tiers.set(clinicalIdentity(row.condition), row.tier); }
  names.delete(""); 
  const uncovered = [...names].filter(([key]) => !(effective.conditionMgmt ?? []).some(t => clinicalIdentity(t.condition) === key && !!(t.medicines?.trim() || t.initialManagement?.trim())) && !(effective.template?.ddxRows ?? []).some(r => clinicalIdentity(r.condition) === key && !!r.management?.trim())).map(([, name]) => name);
  return { names, uncovered, tiers };
}

/** Locate the existing array without reformatting the rest of the document. */
export function appendManagementText(text: string, additions: Presentation["conditionMgmt"]) {
  const found = /"conditionMgmt"\s*:\s*\[/.exec(text);
  if (!found || !additions.length) return undefined;
  const start = found.index + found[0].length - 1;
  let depth = 0, quoted = false, escaped = false, end = -1;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (escaped) escaped = false; else if (c === "\\") escaped = true; else if (c === '"') quoted = false; continue; }
    if (c === '"') quoted = true;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) { end = i; break; }
  }
  if (end < 0) throw new Error("Missing closing conditionMgmt array");
  const original = JSON.parse(text.slice(start, end + 1));
  const insertion = (original.length ? "," : "") + "\n" + additions.map(row => JSON.stringify(row, null, 1)).join(",\n") + "\n";
  const output = text.slice(0, end) + insertion + text.slice(end);
  JSON.parse(output);
  return { output, insertionAt: end, insertionLength: insertion.length, originalCount: original.length, originalSha256: hash(text) };
}

export function run(write = false) {
  const types = JSON.parse(readFileSync("src/data/refs/presentation-types.json", "utf8"));
  const paths = new Map<number, string>();
  for (const dir of ["cardio", "pres"]) for (const f of readdirSync(`src/data/${dir}`).sort()) if (/^\d+\.json$/.test(f)) paths.set(Number(f.slice(0, -5)), `src/data/${dir}/${f}`);
  const auditPath = "docs/audits/part1-management-20261227.json";
  const prior = existsSync(auditPath) ? JSON.parse(readFileSync(auditPath, "utf8")) : { changes: [] };
  const changes = new Map<string, unknown>(prior.changes.map((x: { path: string }) => [x.path, x]));
  const sheets: unknown[] = [];
  let appended = 0, candidates = 0, missing = 0, total = 0;
  for (const [n, path] of paths) {
    if (types[String(n)] !== "A") continue;
    const text = readFileSync(path, "utf8");
    const raw = JSON.parse(text);
    const p = { ...raw, number: n } as Presentation;
    const eligible = masterEligible(p) || MASTER_TEMPLATE_SHEETS.has(n);
    // The approved chest pain/asthma redesigns intentionally suppress some legacy medication rows.
    const additions = eligible && !MASTER_TEMPLATE_SHEETS.has(n) ? sourceManagementAdditions(p) : [];
    candidates += additions.length;
    const edit = appendManagementText(text, additions);
    if (write && edit) {
      if (changes.has(path)) throw new Error(`Refuse to overwrite a recorded edit: ${path}`);
      writeFileSync(path, edit.output);
      const { output, ...record } = edit;
      changes.set(path, { path, number: n, added: additions.length, ...record, resultSha256: hash(output) });
      appended += additions.length;
    }
    const effective = write && edit ? JSON.parse(edit.output) as Presentation : p;
    const { names, uncovered } = managementGaps(effective);
    total += names.size; missing += uncovered.length;
    sheets.push({ number: n, title: p.presentation, eligible, conditions: names.size, existingTreatmentEntries: (effective.conditionMgmt ?? []).length, proposedFromOwnMatrix: additions.length, missingManagement: uncovered });
  }
  const result = { date: "2026-12-27", scope: "Part 1 Type A; exact full names only; no additional masquerade treatments", note: "Coverage is structural, not independent clinical verification. Differently named subtypes are kept separate. No saved presentation bodies existed at the pre-edit Cloud query.", sheets: sheets.length, conditions: total, missingManagement: missing, candidates, appendedThisRun: appended, changes: [...changes.values()], inventory: sheets };
  if (write) { mkdirSync("docs/audits", { recursive: true }); writeFileSync(auditPath, JSON.stringify(result, null, 1) + "\n"); }
  console.log(JSON.stringify({ mode: write ? "write" : "dry-run", sheets: sheets.length, conditions: total, missingManagement: missing, candidates, appendedThisRun: appended, changedSheets: changes.size }));
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) run(process.argv.includes("--write"));