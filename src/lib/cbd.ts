// FACRRM-style CBD cases (Exam Studio). Static JSON in public/exam-studio/cbd, written only by scripts/import-cbd.mjs.
export type CbdTask = { q: string; prompt: string; material: string[]; model: string; points: string[] };
export type CbdCase = {
  id: string; num: number; area: string; title: string; context: string; patient: string; complaint: string;
  tasks: CbdTask[]; fail_gate: string; summary: string; review: string; minutes: number;
};
export type CbdIndexItem = { id: string; num: number; area: string; title: string; tasks: number };
export type CbdIndex = { count: number; missing: string[]; items: CbdIndexItem[] };

export const CBD_CATEGORIES = [
  "Clinical reasoning",
  "Management planning",
  "Rural and remote context",
  "Doctor–patient relationship",
  "Professionalism and systems",
] as const;

export async function loadCbdIndex(): Promise<CbdIndex> {
  const r = await fetch("/exam-studio/cbd/index.json");
  if (!r.ok) throw new Error("CBD index unavailable");
  return r.json() as Promise<CbdIndex>;
}
export async function loadCbdCase(id: string): Promise<CbdCase> {
  if (!/^CBD-\d{3}$/.test(id)) throw new Error("Bad case id");
  const r = await fetch(`/exam-studio/cbd/${id}.json`);
  if (!r.ok) throw new Error("Case unavailable");
  return r.json() as Promise<CbdCase>;
}

const STOP = new Set(["about", "after", "where", "which", "their", "there", "these", "those", "would", "should", "with", "from", "into", "than", "that", "this", "only", "every", "under", "while", "within", "immediate", "immediately", "patient"]);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9%<>≥≤.\- ]/g, " ").split(/\s+/).map((w) => w.replace(/^[.\-]+|[.\-]+$/g, "")).filter((w) => w.length > 4 && !STOP.has(w));

/** A marking point counts as covered when at least 40% of its key words (min 1) appear in the answer. */
export function pointCovered(point: string, answer: string): boolean {
  const key = [...new Set(words(point))];
  if (!key.length) return false;
  const have = new Set(words(answer));
  const hit = key.filter((w) => have.has(w)).length;
  return hit >= Math.max(1, Math.ceil(key.length * 0.4));
}

/** Overall percentage: 60% checklist coverage + 40% mean of the five category ratings (1–5). */
export function cbdScore(ticked: number, totalPoints: number, ratings: number[]): number {
  const cover = totalPoints ? ticked / totalPoints : 0;
  const rated = ratings.filter((r) => r >= 1 && r <= 5);
  const mean = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 0;
  const rate = rated.length ? (mean - 1) / 4 : 0;
  return Math.round((rated.length ? cover * 0.6 + rate * 0.4 : cover) * 100);
}

export function cbdBand(pct: number, failGateHit: boolean): { label: string; note: string } {
  if (failGateHit) return { label: "Below standard (critical error)", note: "A critical safety error was flagged. This would fail the case regardless of other marks." };
  if (pct >= 80) return { label: "Clearly at fellowship standard", note: "Safe, prioritised and context-aware. Keep practising time management." };
  if (pct >= 65) return { label: "At fellowship standard", note: "Covers the essentials. Tighten the missed points shown in red." };
  if (pct >= 50) return { label: "Borderline", note: "Key elements are missing. Review the model answers task by task." };
  return { label: "Below standard", note: "Major gaps. Re-read the case summary and model answers, then retry the case." };
}

const KEY = "gp-atlas-cbd-progress-v1";
export type CbdAttempt = { id: string; score: number; at: number };
export function readCbdProgress(): Record<string, CbdAttempt> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, CbdAttempt>; } catch { return {}; }
}
export function recordCbd(id: string, score: number) {
  const p = readCbdProgress(); p[id] = { id, score, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ }
}
