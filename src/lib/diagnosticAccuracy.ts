/** Accuracy claims need a source tied to the individual test, not a generic publisher badge. */
export type AccuracyClaim = { sn?: string; sp?: string; lr?: string; source?: string; context?: string };
export function accuracySource(claim: AccuracyClaim): string | null {
  if (!claim.source) return null;
  try { const url = new URL(claim.source); return url.protocol === "https:" ? url.href : null; } catch { return null; }
}
export function accuracyValues(claim: AccuracyClaim): string[] {
  if (!accuracySource(claim)) return [];
  return ([["Sensitivity", claim.sn], ["Specificity", claim.sp], ["Likelihood ratio", claim.lr]] as const)
    .filter((x) => !!x[1]).map(([label, value]) => `${label}: ${value}`);
}
/** Only an authored association may appear as a positive finding; never guess from shared words. */
export function examinationFinding<T>(row: { findingIndex?: number }, findings: T[] | undefined): T | undefined {
  const i = row.findingIndex;
  return i !== undefined && Number.isInteger(i) && i >= 0 ? findings?.[i] : undefined;
}
