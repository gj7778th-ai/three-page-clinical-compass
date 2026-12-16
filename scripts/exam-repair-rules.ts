/** Rewrites may rearrange observations, but must not invent or drop numerical facts. */
export function sameClinicalNumbers(source: string, rewritten: string): boolean {
  const values = (text: string) => new Set(text.match(/\d+(?:\.\d+)?/g) ?? []);
  const before = values(source), after = values(rewritten);
  return before.size === after.size && [...before].every((value) => after.has(value));
}