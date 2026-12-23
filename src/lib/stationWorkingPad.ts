import type { CceStation, OsceStation, RubricItem } from "./exam-types";
import { coverage, MET } from "./stationScoring";

export type WorkingTask = { key: string; label: string; task: string };
const COVER = [/histor|\bICE\b|concern/i, /examin|investigat|test/i, /differential|reasoning|diagnos/i, /manag|safety.?net|plan|treat/i];
const DEFAULTS = ["History & Patient Concerns (ICE)", "Examination & Investigations", "Clinical Reasoning & Differentials", "Management & Safety-Netting"];
const isStampsItem = (item: CceStation | OsceStation) => (item.exams ?? []).some((e) => /stamps/i.test(e));
/** CCE/OSCE: 4 or 5 tasks, half each, chosen by a stable hash of the station id (owner 2 Dec 2026). */
export function targetTaskCount(item: CceStation | OsceStation): number {
  if (isStampsItem(item)) return 3;
  let h = 0;
  for (const ch of String(item.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 2 === 0 ? 4 : 5;
}
const group = <T,>(xs: T[], count: number) => Array.from({ length: count }, (_, i) => xs.slice(Math.floor(i * xs.length / count), Math.floor((i + 1) * xs.length / count)));
/** Combine adjacent stages rather than dropping any original task or disclosure; top up short stations with standard consultation steps. */
export function workingTasks(item: CceStation | OsceStation): WorkingTask[] {
  const stages = item.stages ?? [];
  const stamps = isStampsItem(item);
  const target = targetTaskCount(item);
  let base: WorkingTask[];
  if (stages.length >= 4 || (stamps && stages.length >= 2)) {
    const count = stamps ? Math.min(target, stages.length) : Math.min(target, stages.length);
    base = group(stages, count).map((g, i) => ({ key: `stage-${i}`, label: `${i + 1}. ${g.map((s) => s.title).join(" & ")}`, task: g.map((s) => s.question).join("\n") }));
  } else {
    const tasks = "candidateTasks" in item ? item.candidateTasks : [];
    if (tasks.length >= 2) {
      base = group(tasks, Math.min(target, tasks.length)).map((g, i) => ({ key: `task-${i}`, label: `Task ${i + 1}`, task: g.join("\n") }));
    } else base = [];
  }
  if (stamps && base.length) return base;
  const covered = (re: RegExp) => base.some((b) => re.test(`${b.label} ${b.task}`));
  const pad = DEFAULTS.filter((label, i) => !covered(COVER[i]!));
  while (base.length < target) {
    const d = pad.shift();
    if (d) { base.push({ key: `domain-${base.length}`, label: `${base.length + 1}. ${d}`, task: "" }); continue; }
    // Every standard step is already asked: split the longest real task (words unchanged) instead of repeating one.
    const parts = (t: string) => t.split(/\n+|(?<=[.?!])\s+(?=[A-Z])/).map((x) => x.trim()).filter(Boolean);
    const i = base.reduce((bi, b, k) => (parts(b.task).length > parts(base[bi]!.task).length ? k : bi), 0);
    const ps = parts(base[i]!.task);
    if (ps.length < 2) { if (covered(/follow.?up/i)) break; base.push({ key: `domain-${base.length}`, label: `${base.length + 1}. Further follow-up`, task: "" }); continue; }
    const h = Math.ceil(ps.length / 2), b0 = base[i]!;
    base.splice(i, 1, { ...b0, task: ps.slice(0, h).join("\n") }, { key: `${b0.key}-b`, label: b0.label, task: ps.slice(h).join("\n") });
  }
  return base.map((b, k) => ({ ...b, label: b.label.replace(/^(\d+\.|Task \d+)/, (m) => (m.startsWith("Task") ? `Task ${k + 1}` : `${k + 1}.`)) }));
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
  const sn = tasks.filter((t) => t.key.startsWith("stage-")).length || n;
  const byStep: RubricItem[][] = tasks.map(() => []);
  if (sn < n || stages.length >= 4) {
    tasks.forEach((t, i) => {
      if (!t.key.startsWith("stage-")) return;
      for (const s of stages.slice(Math.floor(i * stages.length / sn), Math.floor((i + 1) * stages.length / sn))) byStep[i]!.push(...s.checklist);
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
    const group = t.key.startsWith("stage-") ? stages.slice(Math.floor(i * stages.length / sn), Math.floor((i + 1) * stages.length / sn)) : [];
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
  return item.checklist.flatMap((c, i) => (coverage(c.criterion, answer) >= MET || coverage(`${c.criterion} ${c.detail ?? ""}`, answer) >= MET ? [i] : []));
}

/** Up to three examiner prompts per task (owner, 23 Dec 2026): a prompt is given only when a saved answer still misses a checklist step, one at a time, and a further one only after the candidate has changed the answer. Returns the new prompt count, or null to move on. */
export const MAX_TASK_PROMPTS = 3;
export function nextPromptCount(given: number, stillMissing: boolean, answerChanged: boolean): number | null {
  return stillMissing && given < MAX_TASK_PROMPTS && (given === 0 || answerChanged) ? given + 1 : null;
}

/**
 * A task holding five or more jobs is worked one job at a time, each with its own answer box (owner, 23 Dec 2026).
 * The station keeps its 4–5 tasks; words, order and marking are unchanged. Returns null for an ordinary task.
 */
export const CROWDED_TASK_JOBS = 5;
/** "Discuss history, examination, differentials, management and follow-up." is five jobs under one verb: each keeps the verb and its own words. Sentences with case facts (a colon or a number) are never split. */
function listJobs(sentence: string): string[] {
  const m = /^([A-Z][a-z]+)\s+(.+?)[.?!]?$/.exec(sentence);
  if (!m || /[:;\d(]/.test(sentence)) return [sentence];
  const parts = m[2]!.split(/,\s+(?:and\s+)?|\s+and\s+/).map((x) => x.trim()).filter(Boolean);
  return parts.length >= CROWDED_TASK_JOBS && parts.every((x) => x.split(/\s+/).length <= 5) ? parts.map((x) => `${m[1]} ${x}.`) : [sentence];
}
export function taskJobs(task: string): string[] | null {
  const jobs = task.split(/\n+|(?<=[.?!])\s+(?=[A-Z])/).map((x) => x.trim()).filter(Boolean).flatMap(listJobs);
  return jobs.length >= CROWDED_TASK_JOBS ? jobs : null;
}
/** The task's single marked answer: each job's answer in order, so checklist marking and prompts work as before. */
export function joinJobAnswers(answers: readonly string[]): string {
  return answers.map((a) => a.trim()).filter(Boolean).join("\n");
}
