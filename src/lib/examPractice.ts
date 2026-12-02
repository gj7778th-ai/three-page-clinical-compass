// Deterministic mock-exam drawing, scoring and on-device progress. No server, no AI.
import { text, type Format, type Item } from "./examStudio";

export const topicOf = (it: Item) => text(it["topic"] ?? it["domain"] ?? it["theme"] ?? it.title ?? "General").slice(0, 80) || "General";
export const domainOf = (it: Item) => text(it["domain"] ?? it["examiner_domains"] ?? "").split(/[;,]/)[0]?.trim().slice(0, 60) || "Not tagged";

export type Paper = { id: string; label: string; format: Format; count: number; minutes: number; note: string; area?: string | undefined };
export const PAPERS: Paper[] = [
  { id: "akt", label: "AKT – full paper", format: "mcq", count: 150, minutes: 210, note: "150 MCQs, 3.5 hours" },
  { id: "akt-short", label: "AKT – practice", format: "mcq", count: 30, minutes: 42, note: "30 MCQs, 42 minutes" },
  { id: "emq", label: "EMQ – paper", format: "emq", count: 10, minutes: 90, note: "10 sets of 8–10 cases" },
  { id: "emq-short", label: "EMQ – practice", format: "emq", count: 3, minutes: 27, note: "3 sets" },
  { id: "kfp", label: "KFP – full paper", format: "kfp", count: 26, minutes: 180, note: "26 cases, 3 hours" },
  { id: "kfp-short", label: "KFP – practice", format: "kfp", count: 6, minutes: 42, note: "6 cases" },
  { id: "cce", label: "CCE – station run", format: "cce", count: 9, minutes: 135, note: "9 stations, 15 minutes each with reading time" },
  { id: "cce-short", label: "CCE – practice", format: "cce", count: 3, minutes: 45, note: "3 stations" },
  { id: "stamps", label: "StAMPS – scenario set", format: "stamps", count: 8, minutes: 96, note: "8 rural scenarios, 12 minutes each" },
  { id: "osce", label: "OSCE – circuit", format: "osce", count: 10, minutes: 100, note: "10 stations, 10 minutes each" },
];

export const CUSTOM_COUNTS = [10, 20, 30, 50, 75, 100, 150];
/** Custom MCQ paper: 1.4 minutes per question, as in the real AKT. */
export function customPaper(count: number, area?: string): Paper {
  const minutes = Math.round(count * 1.4);
  return { id: `custom-${count}-${area ?? "all"}`, label: `Custom MCQ paper${area ? ` – ${area}` : ""}`, format: "mcq", count, minutes, note: `${count} MCQs, ${minutes} minutes`, area };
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
const LEVEL_SHARE: [string, number][] = [["Moderate", 0.4], ["Difficult", 0.4], ["Very difficult", 0.2]];

/** Draw n items keeping 40/40/20 by level and spreading topics (round-robin across topics within a level). */
export function drawPaper(items: Item[], n: number, seed: number): Item[] {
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
export type Attempt = { sid: string; format: Format; topic: string; level: string; score: number; at: number };
export type MockResult = { paper: string; score: number; total: number; seconds: number; at: number };
export type Progress = { v: 1; attempts: Record<string, Attempt>; bookmarks: string[]; mocks: MockResult[] };
const KEY = "gp-atlas-exam-progress-v1";
const empty = (): Progress => ({ v: 1, attempts: {}, bookmarks: [], mocks: [] });
export function readProgress(): Progress {
  if (typeof window === "undefined") return empty();
  try { const p = JSON.parse(localStorage.getItem(KEY) ?? "null"); return p?.v === 1 ? p : empty(); } catch { return empty(); }
}
function write(p: Progress) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }
export function recordAttempt(it: Item, format: Format, score: number) {
  const p = readProgress();
  p.attempts[it.sid] = { sid: it.sid, format, topic: topicOf(it), level: it.level, score, at: Date.now() };
  write(p);
}
export function toggleBookmark(sid: string) { const p = readProgress(); p.bookmarks = p.bookmarks.includes(sid) ? p.bookmarks.filter((s) => s !== sid) : [...p.bookmarks, sid]; write(p); return p.bookmarks.includes(sid); }
export function recordMock(m: MockResult) { const p = readProgress(); p.mocks = [m, ...p.mocks].slice(0, 100); write(p); }
export function resetProgress() { write(empty()); }

/** Topic summary, weakest first (topics with at least one attempt). */
export function topicStats(attempts: Attempt[]) {
  const m = new Map<string, { topic: string; n: number; sum: number }>();
  for (const a of attempts) { const s = m.get(a.topic) ?? { topic: a.topic, n: 0, sum: 0 }; s.n++; s.sum += a.score; m.set(a.topic, s); }
  return [...m.values()].map((s) => ({ topic: s.topic, attempts: s.n, pct: Math.round((s.sum / s.n) * 100) })).sort((a, b) => a.pct - b.pct || b.attempts - a.attempts);
}
