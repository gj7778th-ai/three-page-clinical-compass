/** Repeated history questions (owner, 2 Jan 2027): two questions are the same ask when most of their content words match. Deterministic, within one sheet only. */
const STOP = new Set("have has had having been being were was are is do does did you your yours any the and or but with without for from that this these those what when where which who how why can could would should will may might there their them then than into onto about over under after before during also ever just more most some such very much many been it its is a an of to in on at by as if not no yes".split(" "));
export function contentWords(q: string): Set<string> {
  return new Set(q.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(?:ing|ed|es|s)$/, "")));
}
/** True when the shorter question's content words are largely contained in the other (at least three shared words and three-fifths of the shorter). */
export function sameQuestion(a: string, b: string): boolean {
  const x = contentWords(a), y = contentWords(b);
  if (!x.size || !y.size) return false;
  const [s, l] = x.size <= y.size ? [x, y] : [y, x];
  let shared = 0;
  for (const w of s) if (l.has(w)) shared += 1;
  return shared === s.size && s.size >= 2 || shared >= 3 && shared / s.size >= 0.6;
}
/** Keeps the first of each repeated question, in order. */
export function dropRepeats<T>(items: readonly T[], text: (x: T) => string, earlier: readonly string[] = []): T[] {
  const seen = [...earlier];
  return items.filter((x) => { const q = text(x); if (!q.trim()) return true; if (seen.some((s) => sameQuestion(s, q))) return false; seen.push(q); return true; });
}

/** A reason that states the purpose of asking ("Assesses…", "Identifies…") rather than what a yes points to. */
export const isPurpose = (t: string) => /^(?:assess|identif|establish|help|explor|look|enabl|support|check|confirm|distinguish|screen|clarif|determin|guid|defin|inform|detect|reduc|provid|record|document)/i.test(t.trim());
