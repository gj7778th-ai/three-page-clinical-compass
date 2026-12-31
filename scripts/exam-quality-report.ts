// DEVELOPMENT ONLY (owner 15 Dec 2026). Runs the same automated checks as the owner review page over the packaged bank and writes
// exam-bank/exam-studio/quality/summary.json for the owner dashboard. Counts are of the packaged files; owner edits saved online are not included.
// Automated checks are not medical verification.  Usage: bun scripts/exam-quality-report.ts [outFile]
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { FORMATS, dropDuplicateScenarios, scenarioKey, type Format, type Item } from "../src/lib/examStudio";
import { originalItem, withEmqStems, type EmqStems } from "../src/lib/originalStudio";
import { auditItem, reviewStatus, humanReview, identicalCases } from "../src/lib/examReviewFlags";
import { EXAM_BANKS, bankMembership } from "../src/lib/examBanks";
import { EXAM_PROFILE_VERSION } from "../src/lib/examProfiles";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const overlay = (name: string): Record<string, { scenario: string; tasks?: string[] }> => { try { return read(`exam-bank/exam-studio/${name}`); } catch { return {}; } };

/** The pool exactly as Exam Studio builds it (original first, generated twins supply marking detail only), before duplicate removal. */
export function packagedPool(f: Format): Item[] {
  const rows: Record<string, unknown>[] = read(`exam-bank/studio-original/${f}.json`);
  const rw = f === "stamps" ? overlay("stamps-original-rewrite.json") : f === "kfp" ? overlay("kfp-original-rewrite.json") : {};
  const stems: EmqStems = f === "emq" ? (() => { try { return read("exam-bank/exam-studio/emq-original-rewrite.json"); } catch { return {}; } })() : {};
  const original = rows.map((r0) => { const row = withEmqStems(r0, stems[String(r0["id"])]); const o = rw[String(row["id"])]; return originalItem(o ? { ...row, original_scenario: row["scenario"], scenario: o.scenario, ...(o.tasks ? { rewriteTasks: o.tasks } : {}) } : row, f); });
  const generated: Item[] = readdirSync("exam-bank/exam-studio").filter((x) => new RegExp(`^${f}-\\d+\\.json$`).test(x)).sort().flatMap((x) => read(`exam-bank/exam-studio/${x}`).items);
  const ids = new Set(original.map((i) => i["id"])); const byId = new Map(generated.map((i) => [i["id"], i]));
  for (const i of original) { const twin = byId.get(i["id"]); if (twin) i["generatedSource"] = twin; }
  return [...original, ...generated.filter((i) => !ids.has(i["id"]))];
}

if (import.meta.main) {
  const out = process.argv[2] ?? "exam-bank/exam-studio/quality/summary.json";
  const formats: Record<string, unknown> = {}; let inspected = 0;
  for (const { id: f } of FORMATS) {
    const pool = packagedPool(f); const shown = dropDuplicateScenarios(pool);
    const dup = identicalCases(pool, scenarioKey);
    const status = { structural: 0, review: 0, "checks-passed": 0 }; const flags: Record<string, { label: string; severity: string; count: number }> = {};
    const profiles: Record<string, { exam: number; shared: number; structural: number }> = {}; let pending = 0;
    for (const it of shown) {
      const fl = auditItem(f, it); const st = reviewStatus(fl); status[st]++;
      if (humanReview(it) === "Pending expert review") pending++;
      for (const x of fl) { const e = (flags[x.code] ??= { label: x.label.replace(/\d+/g, "N"), severity: x.severity, count: 0 }); e.count++; }
      for (const b of EXAM_BANKS) { const m = bankMembership(b, f, it); if (!m) continue; const p = (profiles[b.id] ??= { exam: 0, shared: 0, structural: 0 }); p[m]++; if (st === "structural") p.structural++; }
    }
    inspected += shown.length;
    formats[f] = { inspected: shown.length, identicalHidden: dup.size, status, pendingExpertReview: pending, expertReviewed: shown.length - pending, profiles, flags: Object.fromEntries(Object.entries(flags).sort((a, b) => b[1].count - a[1].count)) };
  }
  const summary = { note: "Automated checks of the packaged bank. They find structural faults and items a person must judge; they are not medical verification.", profileVersion: EXAM_PROFILE_VERSION, generated: new Date().toISOString().slice(0, 10), inspected, formats };
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(summary, null, 1));
  for (const [f, v] of Object.entries(formats)) { const x = v as { inspected: number; status: Record<string, number>; identicalHidden: number }; console.log(f, x.inspected, JSON.stringify(x.status), "identical hidden", x.identicalHidden); }
  console.log("inspected", inspected);
}
