/** Whole-term matching for clinical text (owner, 21 Dec 2026): a term matches only as complete words, never as letters inside a longer word. */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s: string) => s.normalize("NFKC").replace(/[‐‑‒–—]/g, "-").replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const cache = new Map<string, RegExp>();

/** Case-insensitive pattern for one complete term; spaces and hyphens inside the term are interchangeable. */
export function termPattern(term: string): RegExp | null {
  const t = norm(term);
  if (!t) return null;
  let re = cache.get(t);
  if (!re) {
    const body = t.split(/[\s-]+/).map(esc).join("[\\s-]+");
    re = new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, "iu");
    cache.set(t, re);
  }
  return re;
}
/** True when `term` occurs in `text` as a complete word or phrase ("bin" never matches "binocular", "tension" never matches "hypertension"). */
export function termIn(text: string, term: string): boolean {
  const re = termPattern(term);
  return !!re && re.test(norm(text));
}
/** Longest complete term found in the text, so "carpal tunnel syndrome" wins over "carpal". */
export function longestTerm(text: string, terms: readonly string[]): string | undefined {
  return [...terms].sort((a, b) => b.length - a.length).find((t) => termIn(text, t));
}
/** Complete-term equality, ignoring case, hyphen/space and typographic differences. */
export function sameTerm(a: string, b: string): boolean {
  return norm(a).toLowerCase().replace(/-/g, " ") === norm(b).toLowerCase().replace(/-/g, " ");
}
/** Same pattern with a leading word boundary on every alternative, so a stem can start a word but never sit inside one ("rash" never matches "crash"). */
export const wordStart = (re: RegExp) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${re.source})`, re.flags.includes("u") ? re.flags : `${re.flags}u`);
/** Reader search: every query word must begin a word of the text; words of three letters or fewer must match a whole word ("bin" never finds "binocular", "itis" never finds "bronchitis"). */
export function searchMatch(text: string, query: string): boolean {
  const words = norm(query).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!words.length) return true;
  const hay = norm(text).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return words.every((w) => hay.some((h) => (w.length <= 3 ? h === w : h.startsWith(w))));
}
