/** Maps descriptive ECG text (or objects) on presentation sheets to a drawable pattern key, so each strip differs. */
const RULES: [RegExp, string][] = [
  [/de\s*winter/i, "dewinter"], [/wellens/i, "wellens"], [/brugada/i, "brugada"], [/torsades/i, "torsades"],
  [/pericardit/i, "pericarditis"], [/\bpe\b|pulmonary embol|s1q3t3/i, "pe"],
  [/\bnstemi\b|st[- ]?depression/i, "stdep"], [/\bstemi\b|st[- ]?elevation/i, "stemi"],
  [/ventricular fibrillation|\bvf\b/i, "vf"], [/ventricular tachy|\bvt\b/i, "vt"],
  [/atrial flutter|flutter/i, "flutter"], [/atrial fibrillation|\baf\b/i, "af"],
  [/wpw|wolff|pre-?excitation|delta wave/i, "wpw"], [/\bsvt\b|supraventricular|avnrt/i, "svt"],
  [/complete heart block|third[- ]degree|3rd[- ]degree|chb/i, "chb"], [/mobitz ii|mobitz 2|type ii/i, "mobitz2"],
  [/wenckebach|mobitz i\b|mobitz 1/i, "mobitz1"], [/first[- ]degree|1st[- ]degree/i, "firstdeg"],
  [/\blbbb\b|left bundle/i, "lbbb"], [/\brbbb\b|right bundle/i, "rbbb"],
  [/hyperkal/i, "hyperk"], [/hypokal/i, "hypok"], [/hypocalc/i, "hypoca"], [/digoxin/i, "digoxin"],
  [/osborn|hypotherm/i, "osborn"], [/long qt|qt prolong/i, "longqt"], [/\blvh\b|left ventricular hypertroph/i, "lvh"],
  [/\brvh\b|right ventricular hypertroph|rv strain/i, "rvh"], [/paced|pacemaker/i, "paced"], [/asystole/i, "asystole"],
  [/ectopic|premature ventricular|\bpvc|\bvpb/i, "ectopic"], [/junctional/i, "junctional"],
  [/st[- ]?depression|nstemi|ischaem|t[- ]wave inversion/i, "stdep"],
  [/bradycard/i, "brady"], [/tachycard/i, "tachy"], [/normal sinus|^normal/i, "normal"],
];
export function resolveEcgKey(x: unknown, known: Record<string, unknown>): string | null {
  const text = typeof x === "string" ? x : x && typeof x === "object" ? Object.values(x as Record<string, unknown>).filter((v) => typeof v === "string").join(" ") : "";
  if (!text) return null;
  const has = (key: string) => Object.hasOwn(known, key);
  const match = (value: string) => {
    const k = value.trim().toLowerCase();
    if (has(k)) return k;
    return RULES.find(([re, key]) => has(key) && re.test(value))?.[1] ?? null;
  };
  // A labelled description can mention reciprocal or alternative patterns later on.
  // Prefer its heading rather than silently choosing a secondary finding.
  const colon = text.indexOf(":");
  if (colon > 0) {
    const heading = text.slice(0, colon).trim();
    // The chest-pain source explicitly describes anterior ST depression for posterior MI.
    // Retain that generic waveform illustration; it cannot establish an infarct territory.
    if (/^posterior\s+(?:stemi|mi)\b/i.test(heading) && /\bst[- ]?depression\b/i.test(text) && has("stdep")) return "stdep";
    return match(heading) ?? match(text);
  }
  return match(text);
}
/** Distinct keys in order, normal first. */
export function ecgKeys(list: unknown[] | undefined, known: Record<string, unknown>): string[] {
  const out = ["normal"];
  for (const x of list ?? []) { const k = resolveEcgKey(x, known); if (k && !out.includes(k)) out.push(k); }
  return out;
}
