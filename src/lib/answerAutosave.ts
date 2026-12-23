/**
 * Exam Studio answers are never kept between attempts (owner, 23 Dec 2026): every attempt, and every new
 * person on the same device, starts with empty boxes. Only scores are kept, for My Progress.
 * These helpers keep their names so callers stay unchanged; they now only clear what older versions stored.
 */
export const ANSWER_KEY_PREFIXES = ["gp_atlas_task_pad_v1_", "gp_atlas_pad_v1_", "gp_atlas_cbd_answers_v1_", "gp_atlas_workstation_v1_"] as const;
export function loadSaved<T>(key: string, fallback: T): T {
  clearSaved(key);
  return fallback;
}
export function saveNow(key: string, _value: unknown): void {
  clearSaved(key);
}
export function clearSaved(key: string): void {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}
/** Removes every typed answer an older version left on this device. Scores and progress use other keys and stay. */
export function purgeSavedAnswers(): number {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((k): k is string => !!k && ANSWER_KEY_PREFIXES.some((p) => k.startsWith(p)));
    keys.forEach((k) => localStorage.removeItem(k));
    return keys.length;
  } catch { return 0; }
}
