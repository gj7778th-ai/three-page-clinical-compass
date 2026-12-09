import { namePatients } from "./patientNames";
export type KfpQ = { q: string; options: string[]; max: number; answers: number[]; why: string };
export type Kfp = { id: string; title: string; stem: string; questions: KfpQ[]; p?: string };
export type Mcq = { id: string; stem: string; options: string[]; answer: number; why: string };
export type Cce = { id: string; title: string; brief: string; tasks: string[]; examiner: string[]; domains: string[] };
export type EmqVignette = { stem: string; answer: number; why: string; img?: string; caption?: string };
export type Emq = { id: string; theme: string; options: string[]; vignettes: EmqVignette[] };
export type ExamUnit = { id: string; topic: string; source: string; kfp: Kfp[]; mcq: Mcq[]; cce: Cce[]; emq?: Emq[] };

/** EMQ marking: one mark per correctly matched vignette; unanswered scores zero. */
export function scoreEmq(picks: (number | null)[], set: Pick<Emq, "vignettes">): number {
  const n = set.vignettes.length;
  if (!n) return 0;
  return set.vignettes.filter((v, i) => picks[i] === v.answer).length / n;
}
export type ExamIndex = { units: { id: string; topic: string; source: string }[] };

/** KFP marking: over-selection beyond `max` scores zero; otherwise correct picks / total answers. */
export function scoreKfp(selected: number[], q: Pick<KfpQ, "max" | "answers">): number {
  if (selected.length > q.max) return 0;
  const hits = selected.filter((s) => q.answers.includes(s)).length;
  return q.answers.length ? hits / q.answers.length : 0;
}

export async function loadIndex(): Promise<ExamIndex> {
  const r = await fetch("/exam/index.json");
  return r.json();
}
export async function loadUnit(id: string): Promise<ExamUnit> {
  const r = await fetch(`/exam/${id}.json`);
  return namePatients((await r.json()) as ExamUnit, id);
}
