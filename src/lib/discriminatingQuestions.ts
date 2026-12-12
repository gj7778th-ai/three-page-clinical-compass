import type { Presentation } from "./presentations";
import { atlasTags, keyQuestions } from "./gpAtlas";
import { chapterOfNumber } from "./chapterOf";

const normalise = (s?: string) => (s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function mergeDiscriminatingQuestions(p: Presentation) {
  const rows = [
    ...(p.discriminators ?? []).map(d => ({ question: d.question, positive: d.positive, cause: d.cause, followUp: d.followUp ?? "" })),
    // Some sheets store opening questions as plain strings; both shapes must render.
    ...((p.openingQuestions ?? []) as unknown[]).map((d) => typeof d === "string" ? { question: d, positive: "", cause: "", followUp: "" } : { question: (d as { ask?: string }).ask ?? "", positive: (d as { pointsTo?: string }).pointsTo ?? "", cause: (d as { patientSays?: string }).patientSays ?? "", followUp: "" }),
    // Generic system questions only as a fallback for sheets with few of their own (owner 12 Dec 2026).
    ...((p.discriminators ?? []).length >= 3 ? [] : keyQuestions(p.presentation, atlasTags(p.number)?.category, chapterOfNumber(p.number))).map(([question, positive, cause]) => ({ question, positive, cause, followUp: "" })),
  ];
  const merged = new Map<string, typeof rows[number]>();
  for (const row of rows) {
    const key = normalise(row.question);
    if (!key) continue;
    const prior = merged.get(key);
    if (!prior) merged.set(key, { ...row });
    else for (const field of ["positive", "cause", "followUp"] as const) {
      if (row[field] && !normalise(prior[field]).includes(normalise(row[field]))) prior[field] = [prior[field], row[field]].filter(Boolean).join(" · ");
    }
  }
  return [...merged.values()];
}
export type HistoryBucket = "discriminator" | "pmh" | "meds";
const MEDS = /\b(medicat\w*|medicine|drugs?|tablets?|anticoagul\w*|warfarin|steroids?|corticosteroid\w*|nsaids?|aspirin|antibiotics?|statins?|insulin|chemotherap\w*|immunosuppress\w*|contracepti\w*|hrt|over[- ]the[- ]counter|supplements?|herbal|allerg\w*|prescri\w*)\b/i;
const PMH = /\b(history of|previous(ly)?|past (medical|surgical)|known|diagnosed with|ever (had|been)|operations?|surgery|surgical|had .* before|chronic kidney|ckd|diabetes|ihd|heart disease|cancer|transplant|hiv|immunocompromis\w*)\b/i;
/** Medication/allergy and past-history questions get their own headings; symptom probes stay discriminators. */
export function historyBucket(question: string): HistoryBucket {
  if (MEDS.test(question)) return "meds";
  if (PMH.test(question)) return "pmh";
  return "discriminator";
}
