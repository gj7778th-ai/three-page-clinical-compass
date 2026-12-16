import { namePatients } from "./patientNames";
// FACRRM-style CBD cases (Exam Studio). Static JSON in public/exam-studio/cbd, written only by scripts/import-cbd.mjs.
export type CbdTask = { q: string; prompt: string; material: string[]; model: string; points: string[] };
export type CbdCase = {
  id: string; num: number; area: string; title: string; context: string; patient: string; complaint: string;
  tasks: CbdTask[]; fail_gate: string; summary: string; review: string; minutes: number; references?: string[];
};
export type CbdIndexItem = { id: string; num: number; area: string; title: string; tasks: number; qs?: string[] };
export type CbdIndex = { count: number; missing: string[]; items: CbdIndexItem[] };

export const CBD_CATEGORIES = [
  "Clinical reasoning",
  "Management planning",
  "Rural and remote context",
  "Doctor–patient relationship",
  "Professionalism and systems",
] as const;

/** Case banks sharing the CBD player: CBD (30 min) and PESCI practice interviews (3 min reading + 10 min). */
export const CASE_BANKS = {
  cbd: { dir: "cbd", re: /^CBD-\d{3}$/, label: "CBD", plural: "CBD cases" },
  pesci: { dir: "pesci", re: /^PESCI-\d{3}$/, label: "PESCI", plural: "PESCI cases" },
} as const;
export type CaseBank = keyof typeof CASE_BANKS;

export async function loadCbdIndex(bank: CaseBank = "cbd"): Promise<CbdIndex> {
  const r = await fetch(`/exam-studio/${CASE_BANKS[bank].dir}/index.json`);
  if (!r.ok) throw new Error("CBD index unavailable");
  return r.json() as Promise<CbdIndex>;
}
export async function loadCbdCase(id: string, bank: CaseBank = "cbd"): Promise<CbdCase> {
  if (!CASE_BANKS[bank].re.test(id)) throw new Error("Bad case id");
  const r = await fetch(`/exam-studio/${CASE_BANKS[bank].dir}/${id}.json`);
  if (!r.ok) throw new Error("Case unavailable");
  const raw = (await r.json()) as CbdCase;
  // Legacy imported files sometimes store a single Markdown string rather than an array.
  // Normalize without changing the source wording or disclosing examiner-only material.
  const tasks = raw.tasks.map((task) => {
    const material: unknown = task.material;
    return { ...task, material: Array.isArray(material) ? material.filter((m): m is string => typeof m === "string" && !!m.trim()) : typeof material === "string" && material.trim() ? [material] : [] };
  });
  return namePatients({ ...raw, tasks }, id);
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
  if (failGateHit) return { label: "Practice safety concern", note: "A critical safety error was flagged. Review this potential safety issue with a clinician. This is an internal practice flag, not an official examination outcome." };
  if (pct >= 80) return { label: "High practice checklist coverage", note: "Safe, prioritised and context-aware. Keep practising time management." };
  if (pct >= 65) return { label: "Good practice checklist coverage", note: "Covers the essentials. Tighten the missed points shown in red." };
  if (pct >= 50) return { label: "Partial practice checklist coverage", note: "Key elements are missing. Review the model answers task by task." };
  return { label: "Low practice checklist coverage", note: "Major gaps. Re-read the case summary and model answers, then retry the case." };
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

/** Examiner criteria per category (own words after the ACRRM CBD public report): what "at standard" looks like. */
export const CBD_CRITERIA: Record<(typeof CBD_CATEGORIES)[number], { standard: string; below: string }> = {
  "Clinical reasoning": { standard: "Prioritised problem list, safe differentials including the not-to-be-missed, investigations chosen for what they change.", below: "Unfocused or unsafe differentials; misses the dangerous diagnosis; tests ordered without purpose." },
  "Management planning": { standard: "Correct immediate actions, doses and thresholds; clear follow-up, safety-net and escalation plan.", below: "Wrong or missing treatment, dose or threshold; no follow-up or safety-net." },
  "Rural and remote context": { standard: "Uses local resources and point-of-care tests, calls retrieval and telehealth early, plans transport and community supports.", below: "Plans as if in a city hospital; delays retrieval; ignores distance, weather or staffing." },
  "Doctor–patient relationship": { standard: "Patient-centred, culturally safe, uses interpreters or Aboriginal Health Practitioners, shares decisions, explains clearly.", below: "Paternalistic or dismissive; ignores the patient's ideas, culture or family." },
  "Professionalism and systems": { standard: "Consent, capacity, documentation, notification and legal duties; works with the team; reflects on limits of scope.", below: "Misses mandatory reporting, consent or documentation; works beyond scope without support." },
};

const CAT_WORDS: RegExp[] = [
  /differential|diagnos|reason|likely|cause|investigat|test|exam|assess|risk|interpret|ecg|x-ray|ultrasound|bloods?\b/i,
  /manage|treat|dose|mg|start|stop|withhold|prescri|plan|follow|review|safety.?net|admit|refer|monitor/i,
  /rural|remote|retriev|rfds|telehealth|transfer|flight|distance|mmm|clinic|local|community|road|aeromedical/i,
  /patient|family|carer|explain|cultur|aboriginal|interpreter|shared|concern|empath|communicat|consent to|wishes/i,
  /consent|capacity|document|notif|report|legal|mandatory|ahpra|team|handover|isbar|scope|debrief|governance|privacy/i,
];
/** Category a marking point evidences: the first category whose key words it uses; task wording breaks ties; default Clinical reasoning. */
export function pointCategory(point: string, taskQ = ""): number {
  const i = CAT_WORDS.findIndex((re) => re.test(point));
  if (i >= 0) return i;
  const j = CAT_WORDS.findIndex((re) => re.test(taskQ));
  return j >= 0 ? j : 0;
}
/** Suggested 1–5 rating per category from the share of that category's marking points covered; 0 when a category has no points. */
export function suggestRatings(tasks: Pick<CbdTask, "q" | "points">[], ticks: Record<string, boolean>): number[] {
  const tot = [0, 0, 0, 0, 0], got = [0, 0, 0, 0, 0];
  tasks.forEach((t, i) => t.points.forEach((p, k) => { const c = pointCategory(p, t.q); tot[c]!++; if (ticks[`${i}-${k}`]) got[c]!++; }));
  return tot.map((n, c) => (n ? 1 + Math.min(4, Math.floor((got[c]! / n) * 5)) : 0));
}
