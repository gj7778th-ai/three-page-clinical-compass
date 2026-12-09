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
export const EXAMS_WORLDWIDE = "Suitable for postgraduate primary-care and family-medicine exams worldwide — RACGP (AKT, KFP, CCE), ACRRM (MCQ, StAMPS), AMC, MRCGP (AKT, SCA), CCFP, ABFM, RNZCGP, MCPS/FCPS, ICFP/MRCGP International and similar. Australian guidelines remain the reference standard.";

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
  return index;
}
const cache = new Map<string, Item[]>();
export async function loadFormat(f: Format, chunks: number): Promise<Item[]> {
  const hit = cache.get(f); if (hit) return hit;
  const parts = await Promise.all(Array.from({ length: chunks }, (_, i) =>
    fetch(`/exam-studio/${f}-${String(i + 1).padStart(3, "0")}.json`).then((r) => { if (!r.ok) throw new Error(f); return r.json() as Promise<{ items: Item[] }>; })));
  const original = await loadOriginalFormat(f);
  const originalIds = new Set(original.map((item) => item['id']));
  const generated = parts.flatMap((p) => p.items);
  const byId = new Map(generated.map((item) => [item['id'], item]));
  // Original rows that duplicate a generated station keep their wording; the generated copy only supplies marking detail.
  for (const item of original) { const twin = byId.get(item['id']); if (twin) item['generatedSource'] = twin; }
  // Owner 9 Dec 2026: anonymous patients ("a 45-year-old man") get stable names for display; stored items are unchanged.
  const all = [...original, ...generated.filter((item) => !originalIds.has(item['id']))].map((item) => namePatients(item, String(item['id'] ?? item.sid))); cache.set(f, all); return all;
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
