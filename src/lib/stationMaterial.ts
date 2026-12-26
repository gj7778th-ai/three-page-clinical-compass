/** Exam material attached to a station stage (results, medication list, BP diary…), released on click like an exam resource panel. */
export type Material = { label: string; text: string };
const KINDS: [string, RegExp][] = [
  ["BP diary", /\b(bp|blood pressure)\b.*\b(diary|readings?|home|log|ambulatory)\b|\b(diary|log)\b.*\bbp\b/i],
  ["BGL diary", /\b(bgl|blood glucose|glucose|sugar)s?\b.*\b(diary|readings?|log|meter)\b/i],
  ["Medication list", /\b(medications?|medicines?|meds|current drugs?|prescri)/i],
  ["ECG", /\becg\b|electrocardiogra/i],
  ["Imaging report", /\b(x-?ray|cxr|ct|mri|ultrasound|\bus\b|imaging|scan|radiolog|dexa)\b/i],
  ["Results", /\b(fbc|u&e|uec|eGFR|hba1c|lft|tsh|crp|esr|troponin|lipids?|urinalysis|mcs|pathology|results?|mmol|g\/l|µmol|umol)\b/i],
  ["Chart / graph", /\b(chart|graph|centile|percentile|table|spirometr|peak flow)\b/i],
  ["Observations", /\b(obs|observations|vitals|hr|pulse|rr|spo2|temp(erature)?|bmi)\b/i],
  ["Health summary", /\b(health summary|past (medical )?history|pmh|allerg|social history|family history|summary)\b/i],
  ["Letter / note", /\b(letter|referral|discharge|note|report from)\b/i],
  ["Examination findings", /\b(exam(ination)?|on examination|o\/e|findings?|palpat|auscult|inspect)\b/i],
];
const SECRET = /role[- ]?player|(?<![a-z])actor(?![a-z])|simulated patient|\bsp\b|examiner (note|instruction|only)|do not (volunteer|reveal)|if asked|patient (says|will|should)|marking|model answer/i;
export function stationMaterial(disclosure: string | undefined): Material[] {
  if (!disclosure?.trim()) return [];
  const parts = disclosure.split(/\n+|(?<=[.;])\s+(?=[A-Z][A-Za-z /&-]{2,30}:)/).map((p) => p.trim()).filter(Boolean);
  const out: Material[] = [];
  for (const p of parts) {
    if (SECRET.test(p)) continue;
    const kind = KINDS.find(([, re]) => re.test(p));
    if (!kind) continue;
    const prev = out.find((m) => m.label === kind[0]);
    if (prev) prev.text += `\n${p}`; else out.push({ label: kind[0], text: p });
  }
  return out;
}

/** Material in the station's case text (health summary, medicines, results, readings), offered on task 1. */
export function caseMaterial(brief: string | undefined, stage: Material[] = []): Material[] {
  const parts = (brief ?? "").split(/\n+|(?<=\.)\s+/).map((p) => p.trim()).filter(Boolean);
  return stationMaterial(parts.join("\n")).filter((m) => !stage.some((x) => x.label === m.label && x.text === m.text));
}
