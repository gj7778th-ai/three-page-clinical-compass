// DEVELOPMENT ONLY (owner 15 Dec 2026). Runs the same automated checks as the owner review page over the packaged bank and writes
// public/exam-studio/quality/summary.json for the owner dashboard. Counts are of the packaged files; owner edits saved online are not included.
// Automated checks are not medical verification.  Usage: bun scripts/exam-quality-report.ts [outFile]
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { FORMATS, dropDuplicateScenarios, scenarioKey, selectExamPool, type Format, type Item } from "../src/lib/examStudio";
import { originalItem, withEmqStems, type EmqStems } from "../src/lib/originalStudio";
import { auditItem, reviewStatus, humanReview, identicalCases } from "../src/lib/examReviewFlags";
import { EXAM_BANKS, bankMembership } from "../src/lib/examBanks";
import { EXAM_PROFILE_VERSION } from "../src/lib/examProfiles";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const overlay = (name: string): Record<string, { scenario: string; tasks?: string[] }> => { try { return read(`public/exam-studio/${name}`); } catch { return {}; } };

/** Apply the same source aliases and display overlays as loadOriginalFormat. */
function originalPool(f: Format): Item[] {
  const rows: Record<string, unknown>[] = read(`public/studio-original/${f}.json`);
  const rw = f === "stamps" ? overlay("stamps-original-rewrite.json") : f === "kfp" ? overlay("kfp-original-rewrite.json") : {};
  const stems: EmqStems = f === "emq" ? (() => { try { return read("public/exam-studio/emq-original-rewrite.json"); } catch { return {}; } })() : {};
  return rows.map((r0) => { const row = withEmqStems(r0, stems[String(r0["id"])]); const o = rw[String(row["id"])]; return originalItem(o ? { ...row, original_scenario: row["scenario"], scenario: o.scenario, ...(o.tasks ? { rewriteTasks: o.tasks } : {}) } : row, f); });
}
type BankIndex = { formats: Partial<Record<Format, { count: number; chunks: number; cases: number }>> };

/** Read only declared, contiguous chunks, as the live loader does. Fail rather than silently
 * issue an incomplete audit when a manifest is stale or a file is missing. */
export function readIndexedBank(dir: string, f: Format, optional = false): Item[] {
  const path = `${dir}/index.json`;
  if (optional && !existsSync(path)) return [];
  const meta = (read(path) as BankIndex).formats[f];
  if (!meta && optional) return [];
  if (!meta || !Number.isInteger(meta.chunks) || meta.chunks < 0 || !Number.isInteger(meta.count) || meta.count < 0)
    throw new Error(`Invalid ${path} metadata for ${f}`);
  const items: Item[] = [];
  for (let i = 1; i <= meta.chunks; i++) {
    const chunkPath = `${dir}/${f}-${String(i).padStart(3, "0")}.json`;
    const chunk = read(chunkPath) as { items?: Item[] };
    if (!Array.isArray(chunk.items)) throw new Error(`Invalid items in ${chunkPath}`);
    items.push(...chunk.items);
  }
  if (items.length !== meta.count) throw new Error(`${path} ${f}: declared ${meta.count}, found ${items.length}`);
  const cases = f === "emq" ? items.reduce((n, row) => n + (Array.isArray(row["vignettes"]) ? row["vignettes"].length : 0), 0) : items.length;
  if (cases !== meta.cases) throw new Error(`${path} ${f}: declared ${meta.cases} cases, found ${cases}`);
  return items;
}

/** Legacy main-bank structural regression, preserved separately from the full inventory. */
export function packagedPool(f: Format): Item[] {
  const original = originalPool(f);
  const generated: Item[] = readdirSync("public/exam-studio").filter((x) => new RegExp(`^${f}-\\d+\\.json$`).test(x)).sort().flatMap((x) => read(`public/exam-studio/${x}`).items);
  const ids = new Set(original.map((i) => i["id"])); const byId = new Map(generated.map((i) => [i["id"], i]));
  for (const i of original) { const twin = byId.get(i["id"]); if (twin) i["generatedSource"] = twin; }
  return [...original, ...generated.filter((i) => !ids.has(i["id"]))];
}

/** All three packaged sources, selected in the same order as loadFormat, before scenario deduplication.
 * Online edits and display-only patient naming are intentionally not applied to a local report. */
export function packagedAuditPool(f: Format) {
  const original = originalPool(f);
  const main = readIndexedBank("public/exam-studio", f);
  const college = readIndexedBank("public/exam-studio/college", f, true);
  const pool = selectExamPool(f, original, [...main, ...college]);
  const originalIds = new Set(original.map(i => i["id"]));
  return { pool, sourceCounts: { original: original.length, main: main.length, college: college.length,
    originalTwinsSuppressed: [...main, ...college].filter(i => originalIds.has(i["id"])).length } };
}

if (import.meta.main) {
  const out = process.argv[2] ?? "public/exam-studio/quality/summary.json";
  const formats: Record<string, unknown> = {}; let inspected = 0;
  for (const { id: f } of FORMATS) {
    const { pool, sourceCounts } = packagedAuditPool(f); const shown = dropDuplicateScenarios(pool);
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
    const cases = f === "emq" ? shown.reduce((n, row) => n + (Array.isArray(row["vignettes"]) ? row["vignettes"].length : 0), 0) : shown.length;
    const levels: Record<string, number> = {};
    for (const row of shown) levels[row.level] = (levels[row.level] ?? 0) + 1;
    formats[f] = { inspected: shown.length, cases, levels, sourceCounts, identicalHidden: pool.length - shown.length, identicalGroups: dup.size, status, pendingExpertReview: pending, expertReviewed: shown.length - pending, profiles, flags: Object.fromEntries(Object.entries(flags).sort((a, b) => b[1].count - a[1].count)) };
  }
  const summary = { note: "Automated checks of original, main and college packaged banks, after live-equivalent selection and duplicate removal. Online edits are not included. They find structural faults and items a person must judge; they are not medical verification.", profileVersion: EXAM_PROFILE_VERSION, generated: new Date().toISOString().slice(0, 10), inspected, formats };
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(summary, null, 1));
  for (const [f, v] of Object.entries(formats)) { const x = v as { inspected: number; status: Record<string, number>; identicalHidden: number }; console.log(f, x.inspected, JSON.stringify(x.status), "identical hidden", x.identicalHidden); }
  console.log("inspected", inspected);
}
