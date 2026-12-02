import type { CceStation, OsceStation, RubricItem } from "./exam-types";
import { coverage, MET } from "./stationScoring";

export type WorkingTask = { key: string; label: string; task: string };
const DEFAULTS = ["History & Patient Concerns (ICE)", "Examination & Investigations", "Clinical Reasoning & Differentials", "Management & Safety-Netting"];
/** Combine adjacent stages rather than dropping any original task or disclosure. */
export function workingTasks(item: CceStation | OsceStation): WorkingTask[] {
  const stages = item.stages ?? [];
  if (stages.length >= 4) {
    const count = Math.min(5, stages.length);
    return Array.from({ length: count }, (_, i) => {
      const group = stages.slice(Math.floor(i * stages.length / count), Math.floor((i + 1) * stages.length / count));
      return { key: `stage-${i}`, label: `${i + 1}. ${group.map((s) => s.title).join(" & ")}`, task: group.map((s) => s.question).join("\n") };
    });
  }
  const tasks = "candidateTasks" in item ? item.candidateTasks : [];
  if (tasks.length >= 2) {
    const count = Math.min(5, tasks.length);
    return Array.from({ length: count }, (_, i) => ({ key: `task-${i}`, label: `Task ${i + 1}`, task: tasks.slice(Math.floor(i * tasks.length / count), Math.floor((i + 1) * tasks.length / count)).join("\n") }));
  }
  return DEFAULTS.map((label, i) => ({ key: `domain-${i}`, label: `${i + 1}. ${label}`, task: "" }));
}

/** A practice nudge only, not a clinical grading decision; final marking remains self-assessed. */
export function missedTaskPrompt(item: CceStation | OsceStation, answer: string): string | null {
  const stage = item.stages?.find((s) => s.prompt && s.checklist.some((c) => coverage(c.criterion, answer) < MET));
  if (stage?.prompt) return stage.prompt;
  const missing = item.checklist.find((c) => /urgent|emergency|safety|tetanus|foreign body|irrigat|escalat/i.test(c.criterion) && coverage(c.criterion, answer) < MET);
  return missing ? "Examiner: Before finishing, reconsider immediate safety, escalation and follow-up. Is any essential step missing?" : null;
}
export type ProgressiveStep = WorkingTask & { prompt: string; disclosure: string; checks: RubricItem[] };
const GENERIC_PROMPT = "Examiner: \"Is there anything else you would like to ask, check or explain before we move on?\"";

/** One step per working task; each carries the checklist items it is marked against and an indirect prompt. */
export function progressiveSteps(item: CceStation | OsceStation): ProgressiveStep[] {
  const tasks = workingTasks(item);
  const stages = item.stages ?? [];
  const actorPrompts = "patientPrompts" in item ? item.patientPrompts : item.actorPrompts;
  const n = tasks.length;
  const byStep: RubricItem[][] = tasks.map(() => []);
  if (stages.length >= 4) {
    tasks.forEach((_, i) => {
      for (const s of stages.slice(Math.floor(i * stages.length / n), Math.floor((i + 1) * stages.length / n))) byStep[i]!.push(...s.checklist);
    });
  }
  if (byStep.every((c) => c.length === 0) && item.checklist.some((c) => /^Task \d+$/.test(c.group ?? ""))) {
    item.checklist.forEach((c) => { const m = /^Task (\d+)$/.exec(c.group ?? ""); const i = m ? Number(m[1]) - 1 : n - 1; byStep[Math.min(n - 1, Math.max(0, i))]!.push(c); });
  }
  if (byStep.every((c) => c.length === 0)) {
    item.checklist.forEach((c, idx) => {
      let best = -1, bestCov = 0;
      tasks.forEach((t, i) => { const cv = coverage(c.criterion, `${t.label} ${t.task}`); if (cv > bestCov) { bestCov = cv; best = i; } });
      byStep[best >= 0 && bestCov >= 0.2 ? best : Math.min(n - 1, Math.floor(idx * n / Math.max(1, item.checklist.length)))]!.push(c);
    });
  }
  return tasks.map((t, i) => {
    const group = stages.length >= 4 ? stages.slice(Math.floor(i * stages.length / n), Math.floor((i + 1) * stages.length / n)) : [];
    const prompt = group.find((s) => s.prompt)?.prompt ?? actorPrompts[i] ?? GENERIC_PROMPT;
    return { ...t, prompt, disclosure: group.map((s) => s.disclosure).filter(Boolean).join("\n"), checks: byStep[i]! };
  });
}

/** Checklist items of a step not yet covered by the answer. */
export function missedForStep(step: ProgressiveStep, answer: string): RubricItem[] {
  return step.checks.filter((c) => coverage(`${c.criterion} ${c.detail ?? ""}`, answer) < MET && coverage(c.criterion, answer) < MET);
}

/** Indirect prompt when under half of the step's checklist is covered or a safety step is missing; never names the answer. */
export function stepPrompt(step: ProgressiveStep, answer: string): string | null {
  const missed = missedForStep(step, answer);
  if (!step.checks.length) return answer.trim().length < 40 ? GENERIC_PROMPT : null;
  const safety = missed.some((c) => /urgent|emergency|safety|red flag|tetanus|foreign body|irrigat|escalat|refer/i.test(c.criterion));
  return safety || missed.length > step.checks.length / 2 ? step.prompt : null;
}

/** Indices of whole-station checklist items detected in the candidate's answers (starting point for self-marking). */
export function autoDetected(item: CceStation | OsceStation, answer: string): number[] {
  return item.checklist.flatMap((c, i) => (coverage(c.criterion, answer) >= MET ? [i] : []));
}
