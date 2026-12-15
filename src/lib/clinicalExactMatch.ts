/** Full-label matching only. Preserve clinical qualifiers; refuse ambiguous matches. */
export const clinicalKey = (value: string | undefined | null): string =>
  (value ?? "").toLowerCase().trim().replace(/[^a-z0-9]+/g, " ").trim();

export function uniqueClinicalMatch<T>(label: string, rows: readonly T[] | undefined, getLabel: (row: T) => string): T | undefined {
  const key = clinicalKey(label);
  if (!key) return undefined;
  const matches = (rows ?? []).filter(row => clinicalKey(getLabel(row)) === key);
  return matches.length === 1 ? matches[0] : undefined;
}

export function unmatchedClinicalLabels<T>(labels: readonly string[], rows: readonly T[] | undefined, getLabel: (row: T) => string): string[] {
  const seen = new Set<string>();
  return labels.filter(label => {
    const key = clinicalKey(label);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return !uniqueClinicalMatch(label, rows, getLabel);
  });
}
