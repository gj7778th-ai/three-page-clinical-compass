export type KfpQ = { q: string; options: string[]; max: number; answers: number[]; why: string };
export type Kfp = { id: string; title: string; stem: string; questions: KfpQ[]; p?: string };
export type Mcq = { id: string; stem: string; options: string[]; answer: number; why: string };
export type Cce = { id: string; title: string; brief: string; tasks: string[]; examiner: string[]; domains: string[] };
export type ExamUnit = { id: string; topic: string; source: string; kfp: Kfp[]; mcq: Mcq[]; cce: Cce[] };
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
  return r.json();
}
