import { loadOriginalFormat } from './originalStudio';
import { namePatients } from './patientNames';
// Static Exam Studio data in public/exam-studio (fetched on demand, never bundled).
export const FORMATS = [
  { id: "mcq", label: "MCQ" }, { id: "emq", label: "EMQ" }, { id: "kfp", label: "KFP" },
  { id: "cce", label: "CCE" }, { id: "osce", label: "OSCE" }, { id: "stamps", label: "StAMPS" },
] as const;
export type Format = (typeof FORMATS)[number]["id"];
export const LEVELS = ["Moderate", "Difficult", "Very difficult"] as const;
export const TARGETS: Record<Format, number> = { mcq: 5000, emq: 5000, kfp: 1500, stamps: 1000, cce: 600, osce: 600 };
export const EXAMS_WORLDWIDE = "Questions are written to Australian guidelines for RACGP (AKT, KFP, CCE), ACRRM (MCQ, StAMPS) and AMC practice. Every question is open under All exams. Choosing an exam gives a curated list: questions written for that exam plus general questions that do not rely on another country's rules, at the level that exam expects (entry exams: moderate to difficult; postgraduate exams: some moderate, mostly difficult and very difficult). Each exam’s official format, source and the date it was checked are shown when you choose it.";

export type StudioIndex = { formats: Record<Format, { count: number; cases: number; chunks: number; levels: Record<string, number> }> };
export type Item = Record<string, unknown> & { sid: string; title?: string; level: string };

export async function loadStudioIndex(): Promise<StudioIndex> {
  const [r, o] = await Promise.all([fetch("/exam-studio/index.json"), fetch("/studio-original/index.json")]);
  if (!r.ok || !o.ok) throw new Error("index");
  const index: StudioIndex = await r.json();
  const original: Record<Format, { count: number; cases: number; levels: Record<string, number> }> = await o.json();
  for (const { id } of FORMATS) {
    index.formats[id].count += original[id].count;
    index.formats[id].cases += original[id].cases;
    for (const [level, count] of Object.entries(original[id].levels)) index.formats[id].levels[level] = (index.formats[id].levels[level] ?? 0) + count;
  }
  // College practice bank (owner 16 Dec 2026): its own files and ids, so the main bank is never renumbered.
  const college = await collegeIndex();
  for (const { id } of FORMATS) { const c = college[id]; if (!c) continue;
    index.formats[id].count += c.count; index.formats[id].cases += c.cases;
    for (const [level, count] of Object.entries(c.levels)) index.formats[id].levels[level] = (index.formats[id].levels[level] ?? 0) + count;
  }
  return index;
}
type CollegeIndex = Partial<Record<Format, { count: number; cases: number; chunks: number; levels: Record<string, number> }>>;
let collegeIdx: Promise<CollegeIndex> | undefined;
const collegeIndex = (): Promise<CollegeIndex> => (collegeIdx ??= fetch("/exam-studio/college/index.json")
  .then(async (r): Promise<CollegeIndex> => (r.ok ? ((await r.json()) as { formats: CollegeIndex }).formats : {})).catch((): CollegeIndex => ({})));
async function loadCollege(f: Format): Promise<Item[]> {
  const n = (await collegeIndex())[f]?.chunks ?? 0;
  const parts = await Promise.all(Array.from({ length: n }, (_, i) => fetch(`/exam-studio/college/${f}-${String(i + 1).padStart(3, "0")}.json`).then((r) => (r.ok ? r.json() as Promise<{ items: Item[] }> : { items: [] })).catch(() => ({ items: [] as Item[] }))));
  return parts.flatMap((p) => p.items);
}
/** Owner 15 Dec 2026: only true duplicates show once (first, original-first copy wins). The key is the WHOLE case wording plus its task
 *  and its answer choices, so two items that share an opening but ask a different question, or offer different choices, both stay. */
const squash = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(squash).join(" ") : v && typeof v === "object" ? Object.values(v).map(squash).join(" ") : v == null ? "" : String(v)).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function scenarioKey(item: Item): string {
  const stem = squash(item['scenario'] ?? item['stem'] ?? item['case'] ?? item['brief']);
  if (stem.length <= 40) return "";
  const task = squash([item['lead_in'], item['leadIn'], item['task'], item['tasks'], item['candidate_task'], item['candidate_tasks'], item['candidateTasks'], item['candidateTask']]);
  const options = Array.isArray(item['options']) ? item['options'].map(squash).sort().join("|") : "";
  return `${stem}#${task}#${options}`;
}
export function dropDuplicateScenarios(items: Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter((item) => { const k = scenarioKey(item); if (!k) return true; if (seen.has(k)) return false; seen.add(k); return true; });
}
const cache = new Map<string, Item[]>();
export async function loadFormat(f: Format, chunks: number): Promise<Item[]> {
  const hit = cache.get(f); if (hit) return hit;
  const parts = await Promise.all(Array.from({ length: chunks }, (_, i) =>
    fetch(`/exam-studio/${f}-${String(i + 1).padStart(3, "0")}.json`).then((r) => { if (!r.ok) throw new Error(f); return r.json() as Promise<{ items: Item[] }>; })));
  const original = await loadOriginalFormat(f);
  const emqCompletion = f === "emq"
    ? await fetch("/exam-studio/emq-original-completion.json").then((r) => r.ok ? r.json() as Promise<{ sets: Record<string, Record<string, unknown>[]>; reviewNote?: string }> : { sets: {} }).catch(() => ({ sets: {} }))
    : { sets: {} as Record<string, Record<string, unknown>[]> };
  if (f === "emq") for (const item of original) {
    const extra = emqCompletion.sets[String(item['id'])];
    if (!Array.isArray(extra)) continue;
    const existing = Array.isArray(item['vignettes']) ? item['vignettes'] as unknown[] : [];
    item['vignettes'] = [...existing, ...extra].slice(0, 12);
    item['review'] = "AI-drafted, unreviewed";
    item['reviewNote'] = emqCompletion.reviewNote ?? "Supplemental vignettes require independent clinical review.";
  }
  const originalIds = new Set(original.map((item) => item['id']));
  const ccfpPath = f === "mcq" ? "/exam-studio/ccfp-samp-001.json" : f === "cce" ? "/exam-studio/ccfp-soo-001.json" : null;
  const ccfpPart = ccfpPath ? await fetch(ccfpPath).then((r) => r.ok ? r.json() as Promise<{ items: Item[] }> : { items: [] }).catch(() => ({ items: [] as Item[] })) : { items: [] as Item[] };
  const generated = [...parts.flatMap((p) => p.items), ...await loadCollege(f), ...ccfpPart.items];
  const byId = new Map(generated.map((item) => [item['id'], item]));
  // Original rows that duplicate a generated station keep their wording; the generated copy supplies missing EMQ vignettes and marking detail.
  for (const item of original) {
    const twin = byId.get(item['id']);
    if (!twin) continue;
    item['generatedSource'] = twin;
    if (f === "emq" && Array.isArray(item['vignettes']) && Array.isArray(twin['vignettes'])) {
      const originalVignettes = item['vignettes'] as Record<string, unknown>[];
      const generatedVignettes = twin['vignettes'] as Record<string, unknown>[];
      const stemKey = (v: Record<string, unknown>) => squash(v['stem'] ?? v['scenario'] ?? v['case']);
      const seen = new Set(originalVignettes.map(stemKey).filter(Boolean));
      const originalOptions = Array.isArray(item['options']) ? item['options'] as unknown[] : [];
      const generatedOptions = Array.isArray(twin['options']) ? twin['options'] as unknown[] : [];
      const missing = generatedVignettes.flatMap((v) => {
        const key = stemKey(v);
        if (!key || seen.has(key) || seen.size >= 12) return [];
        const answerIndex = Number(v['answer_index'] ?? v['answerIndex']);
        const answerText = v['answer_text'] ?? v['answerText'] ?? generatedOptions[answerIndex];
        const mappedIndex = originalOptions.findIndex((option) => squash(option) === squash(answerText));
        // Do not append a case if its keyed answer is absent from the original option list.
        if (mappedIndex < 0) return [];
        seen.add(key);
        return [{ ...v, answer_index: mappedIndex, answer_text: originalOptions[mappedIndex] }];
      });
      if (missing.length) {
        // Keep every original vignette and its answer index unchanged; append only genuinely missing keyed cases.
        item['originalVignettes'] = originalVignettes;
        item['vignettes'] = [...originalVignettes, ...missing];
        item['vignetteCompletionSource'] = "matching complete GP Atlas twin";
      }
    }
  }
  // Owner 9 Dec 2026: anonymous patients ("a 45-year-old man") get stable names for display; stored items are unchanged.
  await applyItemEdits(f, [...original, ...generated]);
  const all = dropDuplicateScenarios([...original, ...generated.filter((item) => !originalIds.has(item['id']))]).map((item) => namePatients(item, String(item['id'] ?? item.sid))); cache.set(f, all); return all;
}
/** Key for owner/editor edits of one exam item (content_overrides kind "exam-item"). */
export function itemEditKey(f: Format, item: Item): string { return `${f}:${String(item['id'] ?? item.sid)}`; }
/** Owner/editor saved edits (JSON of changed fields) overlay the packaged item; packaged files stay unchanged. */
async function applyItemEdits(f: Format, items: Item[]) {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.from("content_overrides").select("key,body").eq("kind", "exam-item").like("key", `${f}:%`);
    if (!data?.length) return;
    const edits = new Map(data.map((r) => [r.key, r.body]));
    for (const item of items) { const b = edits.get(itemEditKey(f, item)); if (b) mergeItemEdit(item, b); }
  } catch { /* edits are optional; packaged items still load */ }
}
export function mergeItemEdit(item: Item, body: string) {
  try { const patch = JSON.parse(body) as Record<string, unknown>; for (const [k, v] of Object.entries(patch)) if (k !== "id" && k !== "sid") (item as Record<string, unknown>)[k] = v; } catch { /* ignore bad edit */ }
}
/** Parse fields that older batches stored as Python-style list strings. */
export function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => (typeof x === "string" ? x : JSON.stringify(x)));
  if (typeof v !== "string" || !v.trim()) return [];
  const s = v.trim();
  if (s.startsWith("[")) { try { return JSON.parse(s.replace(/'/g, '"')); } catch { /* fall through */ } }
  return [s];
}
export function asNums(v: unknown): number[] { return asList(v).map(Number).filter((n) => Number.isFinite(n)); }
export function text(v: unknown): string {
  if (v == null) return ""; if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(text).join("; ");
  if (typeof v === "object") return Object.entries(v as Record<string, unknown>).map(([k, x]) => `${k.replace(/_/g, " ")}: ${text(x)}`).join("\n");
  return String(v);
}
/** KFP: full marks only for exactly the keyed set; partial per correct pick, none if over-selected. */
export function scoreKfpPick(picked: number[], keyed: number[]): number {
  if (picked.length > keyed.length) return 0;
  return picked.filter((p) => keyed.includes(p)).length / Math.max(keyed.length, 1);
}
