/** Device-only autosave for Exam Studio answers (typed or dictated). */
export function loadSaved<T>(key: string, fallback: T): T {
  try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : fallback; } catch { return fallback; }
}
export function saveNow(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}
export function clearSaved(key: string): void {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}
