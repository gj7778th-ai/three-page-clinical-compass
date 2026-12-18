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
const STOP = new Set("with without from that this into over under than then they their there which while signs sign test tests check assess examination exam look feel area side both left right bilateral unilateral normal positive negative suggests suggest present absent possible may cm mm".split(" "));
const MODALITY: [string, RegExp][] = [
  ["sensory", /\b(sensory|sensation|numb|light touch|pinprick|two-point|discrimination|vibration|proprioception|dermatom)/i],
  ["motor", /\b(wasting|atrophy|weakness|power|fasciculation|motor|strength|myotom)/i],
  ["reflex", /\b(reflex|reflexes|jerk|babinski|plantar|clonus|hoffmann)/i],
];
function modality(t: string): string | undefined { return MODALITY.find(([, r]) => r.test(t))?.[0]; }
/** An authored index cannot put a sensory finding under a non-sensory technique. */
function compatible(row: {area?: string; detail?: string}, finding: unknown): boolean {
  const sign = String((finding as {sign?: unknown} | undefined)?.sign ?? "");
  const signMod = modality(sign), rowMod = modality(row.area ?? "");
  if (rowMod && signMod && rowMod !== signMod) return false;
  if (signMod === "sensory" && !/sensory|sensation|touch|pinprick|discrimination|vibration|proprioception|dermatom/i.test(`${row.area ?? ""} ${row.detail ?? ""}`)) return false;
  return true;
}
function words(t: string): Set<string> {
  return new Set(t.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length >= 4 && !STOP.has(w)));
}
/** Authored findingIndex wins; otherwise match the sign's own words to this step, never across sensory/motor/reflex modalities. */
export function examinationFinding<T>(row: { findingIndex?: number; area?: string; detail?: string }, findings: T[] | undefined): T | undefined {
  const i = row.findingIndex;
  if (i !== undefined && Number.isInteger(i) && i >= 0) return compatible(row, findings?.[i]) ? findings?.[i] : undefined;
  if (!findings?.length || !row.area) return undefined;
  const area = row.area, rowText = `${area} ${row.detail ?? ""}`;
  const rowWords = words(rowText);
  const rowMod = modality(area);
  let best: T | undefined, bestScore = 0;
  for (const f of findings) {
    const sign = String((f as { sign?: unknown }).sign ?? "");
    if (!sign) continue;
    const signMod = modality(sign);
    if (rowMod && signMod && rowMod !== signMod) continue;
    let score = 0;
    for (const w of words(sign)) if (rowWords.has(w)) score++;
    if (score > bestScore) { best = f; bestScore = score; }
  }
  return bestScore >= 1 ? best : undefined;
}

/** Pairs a whole examination table: authored links first, then best word matches, each finding used once. */
export function examinationFindings<T>(rows: { findingIndex?: number; area?: string; detail?: string }[], findings: T[] | undefined): (T | undefined)[] {
  const out: (T | undefined)[] = rows.map(() => undefined);
  if (!findings?.length) return out;
  const used = new Set<number>();
  rows.forEach((r, i) => { const k = r.findingIndex; if (k !== undefined && Number.isInteger(k) && k >= 0 && findings[k] !== undefined && compatible(r, findings[k]) && !used.has(k)) { out[i] = findings[k]; used.add(k); } });
  const pairs: [number, number, number][] = [];
  rows.forEach((r, i) => {
    if (out[i] !== undefined || r.findingIndex !== undefined || !r.area) return;
    const areaW = words(r.area), rowW = words(`${r.area} ${r.detail ?? ""}`), rowMod = modality(r.area);
    findings.forEach((f, j) => {
      if (used.has(j)) return;
      const sign = String((f as { sign?: unknown }).sign ?? ""); if (!sign) return;
      const m = modality(sign); if (rowMod && m && rowMod !== m) return;
      let sc = 0; for (const w of words(sign)) sc += areaW.has(w) ? 2 : rowW.has(w) ? 1 : 0;
      if (sc > 0) pairs.push([sc, i, j]);
    });
  });
  pairs.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i, j] of pairs) if (out[i] === undefined && !used.has(j)) { out[i] = findings[j]; used.add(j); }
  return out;
}
