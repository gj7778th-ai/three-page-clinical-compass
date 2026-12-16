/** Maps descriptive ECG text (or objects) on presentation sheets to a drawable pattern key, so each strip differs. */
const RULES: [RegExp, string][] = [
  [/de\s*winter/i, "dewinter"], [/wellens/i, "wellens"], [/brugada/i, "brugada"], [/torsades/i, "torsades"],
  [/pericardit/i, "pericarditis"], [/\bpe\b|pulmonary embol|s1q3t3/i, "pe"],
  [/\bnstemi\b|st(?:[- ]segment)?[- ]?depression/i, "stdep"], [/\bstemi\b|st(?:[- ]segment)?[- ]?elevation/i, "stemi"],
  [/ventricular fibrillation|\bvf\b/i, "vf"], [/ventricular tachy|\bvt\b/i, "vt"],
  [/atrial flutter|flutter/i, "flutter"], [/atrial fibrillation|\baf\b/i, "af"],
  [/wpw|wolff|pre-?excitation|delta wave/i, "wpw"], [/\bsvt\b|supraventricular|avnrt/i, "svt"],
  [/complete heart block|third[- ]degree|3rd[- ]degree|chb/i, "chb"], [/mobitz ii|mobitz 2|type ii/i, "mobitz2"],
  [/wenckebach|mobitz i\b|mobitz 1/i, "mobitz1"], [/first[- ]degree|1st[- ]degree/i, "firstdeg"],
  [/\blbbb\b|left bundle/i, "lbbb"], [/\brbbb\b|right bundle/i, "rbbb"],
  [/hyperkal/i, "hyperk"], [/hypokal/i, "hypok"], [/hypocalc/i, "hypoca"], [/digoxin/i, "digoxin"],
  [/osborn|hypotherm/i, "osborn"], [/long qt|prolonged qtc?\b|qtc? prolong/i, "longqt"], [/\blvh\b|left ventricular hypertroph/i, "lvh"],
  [/\brvh\b|right ventricular hypertroph|rv strain/i, "rvh"], [/paced|pacemaker/i, "paced"], [/asystole/i, "asystole"],
  [/ectopic|premature ventricular|\bpvc|\bvpb/i, "ectopic"], [/junctional/i, "junctional"],
  [/st[- ]?depression|nstemi|ischaem|t[- ]wave inversion/i, "stdep"],
  [/bradycard/i, "brady"], [/tachycard/i, "tachy"], [/normal sinus|^normal/i, "normal"],
];
export function resolveEcgKey(x: unknown, known: Record<string, unknown>): string | null {
  const text = typeof x === "string" ? x : x && typeof x === "object" ? Object.values(x as Record<string, unknown>).filter((v) => typeof v === "string").join(" ") : "";
  if (!text) return null;
  const k = text.trim().toLowerCase();
  if (known[k]) return k;
  for (const [re, key] of RULES) if (re.test(text) && known[key]) return key;
  return null;
}
/** Distinct keys in order, normal first. */
export function ecgKeys(list: unknown[] | undefined, known: Record<string, unknown>): string[] {
  const out = ["normal"];
  for (const x of list ?? []) { const k = resolveEcgKey(x, known); if (k && !out.includes(k)) out.push(k); }
  return out;
}
