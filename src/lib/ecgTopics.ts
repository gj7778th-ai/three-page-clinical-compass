// ECG Interpretation chapter topics → static pages in public/ecg/<slug>.json (written by scripts/build-ecg-topics.py).
import { skills } from "@/lib/chapters";
import chapterIndex from "@/data/refs/ecg-chapters.json";

export const ecgSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/, "");
export const ECG_CHAPTER = "ECG Interpretation";
export const ecgChapters = chapterIndex;
export const ecgTopics: { t: string; seq?: number; slug: string }[] = [
  ...(skills.find((c) => c.name === ECG_CHAPTER)?.topics ?? []).map((t) => ({ ...t, slug: ecgSlug(t.t) })),
  ...ecgChapters.map((t) => ({ t: t.title, slug: t.slug })),
];

export type EcgPattern = { kind: string; name: string; features: string[]; causes: string[]; doNotMiss: string; urgency: string; action: string; pres: number[] };
export type EcgTopic = { slug: string; title: string; intro: string; steps: { n: number; title: string; normal: string; abnormal: string }[]; tools: string[]; patterns: EcgPattern[]; pitfalls: string[]; refs: string[]; review: string; sections?: { title: string; items: string[] }[]; emergencyId?: string; pathway?: string; group?: string };

/** Presentation sheets whose ECG strip should point to a chapter topic. */
export const ECG_FOR_STRIP: Record<string, string> = {
  af: "atrial-fibrillation-and-flutter", flutter: "atrial-fibrillation-and-flutter", svt: "svt-and-wpw", wpw: "svt-and-wpw", vt: "ventricular-tachycardia-and-fibrillation",
  brady: "sinus-rhythms-and-sinus-arrhythmia", chb: "heart-blocks-1st-2nd-3rd-degree", firstdeg: "heart-blocks-1st-2nd-3rd-degree", stemi: "stemi-and-its-territories",
  stdep: "nstemi-ischaemia-st-depression-t-inversion", pericarditis: "pericarditis", lvh: "lvh-and-strain", pe: "pulmonary-embolism-patterns", hyperk: "electrolytes-hyperkalaemia-hypokalaemia-calcium",
};
