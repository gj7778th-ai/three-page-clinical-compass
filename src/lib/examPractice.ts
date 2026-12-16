// Deterministic mock-exam drawing, scoring and on-device progress. No server, no AI.
import { text, type Format, type Item } from "./examStudio";

export const topicOf = (it: Item) => text(it["topic"] ?? it["domain"] ?? it["theme"] ?? it.title ?? "General").slice(0, 80) || "General";
export const domainOf = (it: Item) => text(it["domain"] ?? it["examiner_domains"] ?? "").split(/[;,]/)[0]?.trim().slice(0, 60) || "Not tagged";

export type Paper = { id: string; label: string; format: Format; count: number; minutes: number; note: string; area?: string | undefined };
/** The only mock exam (owner 6 Dec 2026): one short mixed paper. */
export const MIXED = { mcq: 10, kfp: 5, emqCases: 7, clinical: 2 } as const;
export const MIXED_PAPER: Paper = { id: "mixed", label: "Mock exam – short mixed paper", format: "mcq", count: 24, minutes: 60, note: "10 MCQs, 5 KFP cases, 7 EMQ cases and 2 clinical cases · 60 minutes" };
export const MIXED_SECTIONS = [
  { fmt: "mcq", label: "MCQs", minutes: 14 }, { fmt: "kfp", label: "KFP cases", minutes: 20 },
  { fmt: "emq", label: "EMQ cases", minutes: 10 }, { fmt: "clinical", label: "Clinical cases", minutes: 16 },
] as const;
/** Full-length papers (subscribers). Length and time come from the exam profile (examProfiles.ts); a paper whose figures were not
 *  read from the official page, or whose exam has too few tagged questions, is labelled a practice paper, never an official mock. */
export type FullPaper = Paper & { mix: { mcq?: number; kfp?: number; emqCases?: number }; bank: string; profile: string };
export const FULL_PAPERS: FullPaper[] = [
  { id: "akt", bank: "fracgp", profile: "fracgp-akt", label: "FRACGP – AKT practice paper", format: "mcq", count: 150, minutes: 240, note: "150 single-best-answer questions · 4 hours (practice length; not re-checked against the RACGP guide)", mix: { mcq: 150 } },
  { id: "kfp", bank: "fracgp", profile: "fracgp-kfp", label: "FRACGP – KFP", format: "kfp", count: 70, minutes: 240, note: "70 KFP cases · 4 hours", mix: { kfp: 70 } },
  { id: "facrrm", bank: "facrrm", profile: "facrrm-mcq", label: "FACRRM – MCQ practice paper", format: "mcq", count: 125, minutes: 180, note: "125 MCQs · 3 hours (practice length; not re-checked against ACRRM)", mix: { mcq: 125 } },
  { id: "mrcgp", bank: "mrcgp", profile: "mrcgp-akt", label: "MRCGP (UK) – AKT", format: "mcq", count: 160, minutes: 160, note: "160 questions · 160 minutes", mix: { mcq: 160 } },
  { id: "amc", bank: "amc", profile: "amc-cat", label: "AMC CAT (MCQ)", format: "mcq", count: 150, minutes: 210, note: "150 MCQs · 3 h 30 min", mix: { mcq: 150 } },
  { id: "plab", bank: "plab2", profile: "plab-1", label: "PLAB 1", format: "mcq", count: 180, minutes: 180, note: "180 single best answer questions · 3 hours", mix: { mcq: 180 } },
];
/** Which questions a full paper may draw from. "exam" = enough questions belonging to that exam; "general" = too few, so the
 *  paper is drawn from the general practice pool and must be shown as a general practice paper, not that exam's mock. */
export function paperPool(need: number, items: Item[], belongs: (it: Item) => boolean): { items: Item[]; basis: "exam" | "general" } {
  const own = items.filter(belongs);
  return own.length >= need ? { items: own, basis: "exam" } : { items, basis: "general" };
}
/** Draw a full paper from its mix; EMQ sets are split into one-mark cases. */
export function drawFullPaper(p: FullPaper, banks: Partial<Record<Format, Item[]>>, seed: number): MixedItem[] {
  const tag = (f: Format) => (it: Item): MixedItem => ({ ...it, _fmt: f });
  const out: MixedItem[] = [];
  if (p.mix.mcq) out.push(...drawPaper(banks["mcq" as Format] ?? [], p.mix.mcq, seed).map(tag("mcq" as Format)));
  if (p.mix.kfp) out.push(...drawPaper(banks["kfp" as Format] ?? [], p.mix.kfp, seed + 1).map(tag("kfp" as Format)));
  if (p.mix.emqCases) {
    const sets = drawPaper((banks["emq" as Format] ?? []).filter((s) => Array.isArray(s["vignettes"])), 40, seed + 2);
    for (const set of sets) { for (const [i, v] of (set["vignettes"] as unknown[]).entries()) { if (out.filter((x) => x._fmt === "emq").length >= p.mix.emqCases) break; out.push({ ...set, sid: `${set.sid}#${i}`, vignettes: [v], _fmt: "emq" as Format }); } }
  }
  return out;
}
export type MixedItem = Item & { _fmt: Format };
export const CLINICAL: Format[] = ["cce", "osce", "stamps"] as Format[];

/** Build the mixed paper: MCQ, KFP, 7 single EMQ cases from at most 2 sets, 2 clinical cases of different formats and topics. */
export function drawMixedPaper(banks: Partial<Record<Format, Item[]>>, seed: number): MixedItem[] {
  const r = rng(seed);
  const tag = (f: Format) => (it: Item): MixedItem => ({ ...it, _fmt: f });
  const out: MixedItem[] = [
    ...drawPaper(banks["mcq" as Format] ?? [], MIXED.mcq, seed).map(tag("mcq" as Format)),
    ...drawPaper(banks["kfp" as Format] ?? [], MIXED.kfp, seed + 1).map(tag("kfp" as Format)),
  ];
  // EMQ: whole sets drawn, then split so each case is its own one-mark item sharing the set's options.
  const sets = drawPaper((banks["emq" as Format] ?? []).filter((s) => Array.isArray(s["vignettes"]) && (s["vignettes"] as unknown[]).length), 20, seed + 2);
  const cases: MixedItem[] = [];
  for (const set of sets.slice(0, 2)) {
    const vs = set["vignettes"] as unknown[];
    const room = MIXED.emqCases - cases.length; if (room <= 0) break;
    const take = Math.min(room, vs.length);
    vs.slice(0, take).forEach((v, i) => cases.push({ ...set, sid: `${set.sid}#${i}`, vignettes: [v], _fmt: "emq" as Format }));
  }
  out.push(...cases.slice(0, MIXED.emqCases));
  // Clinical: different formats, different topics.
  const fmts = [...CLINICAL].sort(() => r() - 0.5);
  const seen = new Set<string>();
  for (const f of fmts) {
    if (out.filter((x) => CLINICAL.includes(x._fmt)).length >= MIXED.clinical) break;
    const pick = drawPaper(banks[f] ?? [], 10, seed + 3).find((it) => !seen.has(topicOf(it).toLowerCase()));
    if (pick) { seen.add(topicOf(pick).toLowerCase()); out.push(tag(f)(pick)); }
  }
  return out;
}
/** Items in one subject area (all items when no area). */
export const inArea = (items: Item[], area?: string) => (area ? items.filter((i) => topicOf(i) === area) : items);
/** Subject areas with at least `min` items, largest first. */
export function areasOf(items: Item[], min = 10): string[] {
  const n = new Map<string, number>(); for (const i of items) n.set(topicOf(i), (n.get(topicOf(i)) ?? 0) + 1);
  return [...n].filter(([, c]) => c >= min).sort((a, b) => b[1] - a[1]).map(([t]) => t);
}

/** Small seeded PRNG (mulberry32) so a paper can be redrawn identically from its seed. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Default mix of the stored levels. The stored levels are bank labels shared 40/40/20, not a calibrated or official difficulty. */
const DEFAULT_SHARE: [string, number][] = [["Moderate", 0.4], ["Difficult", 0.4], ["Very difficult", 0.2]];

/** Draw n items by level share (default 40/40/20) and spreading topics (round-robin across topics within a level). */
export function drawPaper(items: Item[], n: number, seed: number, LEVEL_SHARE: [string, number][] = DEFAULT_SHARE): Item[] {
  const r = rng(seed);
  const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; };
  const want = LEVEL_SHARE.map(([, s]) => Math.round(n * s)); want[2] = n - want[0]! - want[1]!;
  const out: Item[] = [];
  LEVEL_SHARE.forEach(([lv], k) => {
    const byTopic = new Map<string, Item[]>();
    for (const it of shuffle(items.filter((i) => i.level === lv))) { const t = topicOf(it); byTopic.set(t, [...(byTopic.get(t) ?? []), it]); }
    const queues = shuffle([...byTopic.values()]);
    let took = 0;
    while (took < want[k]! && queues.some((q) => q.length)) for (const q of queues) { if (took >= want[k]!) break; const it = q.shift(); if (it) { out.push(it); took++; } }
  });
  if (out.length < n) { const have = new Set(out.map((i) => i.sid)); out.push(...shuffle(items.filter((i) => !have.has(i.sid))).slice(0, n - out.length)); }
  return shuffle(out);
}

export const scoreMcq = (picked: number | undefined, key: number) => (picked === key ? 1 : 0);
/** EMQ: one mark per case answered correctly, as a fraction of cases. */
export function scoreEmq(picks: (number | undefined)[], keys: number[]) {
  return keys.length ? keys.filter((k, i) => picks[i] === k).length / keys.length : 0;
}

// ---- on-device progress (browser only) ----
export type Attempt = { sid: string; format: Format; topic: string; level: string; score: number; at: number; domains?: Record<string, number> };
/** RACGP/ACRRM fellowship domains used on My Progress (owner plan 9 Dec 2026). */
export const FELLOWSHIP_DOMAINS = ["Communication & consultation skills", "Clinical information gathering & interpretation", "Diagnosis, decision-making & reasoning", "Clinical management & therapeutic reasoning", "Professionalism, safety & ethics"] as const;
/** Deterministic domain for a checklist line or a question type. */
export function fellowshipDomain(t: string): (typeof FELLOWSHIP_DOMAINS)[number] {
  const s = t.toLowerCase();
  if (/communicat|rapport|explain|ice\b|concern|empath|shared decision|language|listen|consult/.test(s)) return FELLOWSHIP_DOMAINS[0];
  if (/consent|confidential|ethic|professional|safety|safe|critical|document|medicolegal|report|notif|cultural/.test(s)) return FELLOWSHIP_DOMAINS[4];
  if (/diagnos|differential|reason|interpret|likely|recognis|identif/.test(s)) return FELLOWSHIP_DOMAINS[2];
  if (/history|examin|investigat|test|imaging|request|ask|gather|assess/.test(s)) return FELLOWSHIP_DOMAINS[1];
  return FELLOWSHIP_DOMAINS[3];
}
/** Score per domain (0–1) from ticked checklist rows. */
export function domainScores(rows: { criterion: string; marks: number }[], ticked: number[]): Record<string, number> {
  const m: Record<string, [number, number]> = {};
  rows.forEach((r, i) => { const d = fellowshipDomain(r.criterion); const v = m[d] ?? [0, 0]; v[1] += r.marks || 1; if (ticked.includes(i)) v[0] += r.marks || 1; m[d] = v; });
  return Object.fromEntries(Object.entries(m).map(([d, [a, b]]) => [d, b ? a / b : 0]));
}
export function domainStats(attempts: Attempt[]) {
  const m = new Map<string, { n: number; sum: number }>();
  for (const a of attempts) {
    const ds = a.domains ?? { [fellowshipDomain(String(a.topic))]: a.score };
    for (const [d, v] of Object.entries(ds)) { const x = m.get(d) ?? { n: 0, sum: 0 }; x.n++; x.sum += v; m.set(d, x); }
  }
  return [...m.entries()].map(([domain, x]) => ({ domain, attempts: x.n, pct: Math.round((x.sum / x.n) * 100) })).sort((a, b) => a.pct - b.pct);
}
export type MockResult = { paper: string; score: number; total: number; seconds: number; at: number };
export type Progress = { v: 1; attempts: Record<string, Attempt>; bookmarks: string[]; mocks: MockResult[] };
const KEY = "gp-atlas-exam-progress-v1";
const empty = (): Progress => ({ v: 1, attempts: {}, bookmarks: [], mocks: [] });
export function readProgress(): Progress {
  if (typeof window === "undefined") return empty();
  try { const p = JSON.parse(localStorage.getItem(KEY) ?? "null"); return p?.v === 1 ? p : empty(); } catch { return empty(); }
}
function write(p: Progress) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }
export function recordAttempt(it: Item, format: Format, score: number, domains?: Record<string, number>) {
  const p = readProgress();
  const qt = text(it["question_type"]);
  const ds = domains ?? (qt ? { [fellowshipDomain(qt)]: score } : undefined);
  p.attempts[it.sid] = { sid: it.sid, format, topic: topicOf(it), level: it.level, score, at: Date.now(), ...(ds ? { domains: ds } : {}) };
  write(p);
}
export function toggleBookmark(sid: string) { const p = readProgress(); p.bookmarks = p.bookmarks.includes(sid) ? p.bookmarks.filter((s) => s !== sid) : [...p.bookmarks, sid]; write(p); return p.bookmarks.includes(sid); }
export function recordMock(m: MockResult) { const p = readProgress(); p.mocks = [m, ...p.mocks.filter((x) => x.at !== m.at)].slice(0, 100); write(p); }
/** Update a saved mock's score in place (after self-rating clinical cases). */
export function updateMock(at: number, score: number) { const p = readProgress(); const m = p.mocks.find((x) => x.at === at); if (m) { m.score = score; write(p); } }
export function resetProgress() { write(empty()); }

/** Topic summary, weakest first (topics with at least one attempt). */
export function topicStats(attempts: Attempt[]) {
  const m = new Map<string, { topic: string; n: number; sum: number }>();
  for (const a of attempts) { const s = m.get(a.topic) ?? { topic: a.topic, n: 0, sum: 0 }; s.n++; s.sum += a.score; m.set(a.topic, s); }
  return [...m.values()].map((s) => ({ topic: s.topic, attempts: s.n, pct: Math.round((s.sum / s.n) * 100) })).sort((a, b) => a.pct - b.pct || b.attempts - a.attempts);
}

/** Adaptive practice (owner 12 Dec 2026): start easy, step up after 5 right in a row at a level, step down after 3 wrong in a row. */
export const ADAPTIVE_LEVELS = ["Moderate", "Difficult", "Very difficult"] as const;
export function adaptiveLevel(attempts: Pick<Attempt, "level" | "score" | "at">[]): string {
  let li = 0, right = 0, wrong = 0;
  for (const a of [...attempts].sort((x, y) => x.at - y.at)) {
    if (a.level !== ADAPTIVE_LEVELS[li]) continue;
    if (a.score >= 1) { right++; wrong = 0; } else { wrong++; right = 0; }
    if (right >= 5 && li < ADAPTIVE_LEVELS.length - 1) { li++; right = 0; wrong = 0; }
    else if (wrong >= 3 && li > 0) { li--; right = 0; wrong = 0; }
  }
  return ADAPTIVE_LEVELS[li] ?? "Moderate";
}
/** Unanswered items at the current level first, then the rest from easiest to hardest. */
export function adaptiveOrder<T extends { sid: string; level?: string }>(items: T[], current: string, answered: (sid: string) => boolean): T[] {
  const rank = (l?: string) => { const i = ADAPTIVE_LEVELS.indexOf((l ?? "") as (typeof ADAPTIVE_LEVELS)[number]); return i < 0 ? 1 : i; };
  const key = (i: T) => (i.level === current && !answered(i.sid) ? -1 : 0) * 10 + rank(i.level) + (answered(i.sid) ? 5 : 0);
  return items.map((it, n) => ({ it, n, k: key(it) })).sort((a, b) => a.k - b.k || a.n - b.n).map((x) => x.it);
}
