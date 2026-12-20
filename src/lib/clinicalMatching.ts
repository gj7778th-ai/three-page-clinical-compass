/** Conservative identities: preserve subtype and qualifier words; never match only the first two words. */
export const clinicalIdentity = (text: string | undefined) => String(text ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
/** Match a whole named condition in an indication, not a shared generic word. */
export function namesCondition(indication: string, condition: string): boolean {
  const name = clinicalIdentity(condition);
  return !!name && (` ${clinicalIdentity(indication)} `).includes(` ${name} `);
}
/** Prefer an exact full test name; a descriptive extension is safe only when unambiguous. */
export function matchingTest<T>(test: string, rows: readonly T[] | undefined, name: (row: T) => string): T | undefined {
  const wanted = clinicalIdentity(test);
  if (!wanted) return undefined;
  const exact = (rows ?? []).filter(row => clinicalIdentity(name(row)) === wanted);
  if (exact.length) return exact.length === 1 ? exact[0] : undefined;
  const extended = (rows ?? []).filter(row => {
    const candidate = clinicalIdentity(name(row));
    return !!candidate && (` ${candidate} `.includes(` ${wanted} `) || ` ${wanted} `.includes(` ${candidate} `));
  });
  return extended.length === 1 ? extended[0] : undefined;
}
