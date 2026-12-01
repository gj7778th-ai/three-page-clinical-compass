import type { CceStation, OsceStation } from "./exam-types";
import { coverage, MET } from "./stationScoring";

export type WorkingTask = { key: string; label: string; task: string };
const DEFAULTS = ["History & Patient Concerns (ICE)", "Examination & Investigations", "Clinical Reasoning & Differentials", "Management & Safety-Netting"];
/** Combine adjacent stages rather than dropping any original task or disclosure. */
export function workingTasks(item: CceStation | OsceStation): WorkingTask[] {
  const stages = item.stages ?? [];
  if (stages.length >= 4) {
    const count = Math.min(6, stages.length);
    return Array.from({ length: count }, (_, i) => {
      const group = stages.slice(Math.floor(i * stages.length / count), Math.floor((i + 1) * stages.length / count));
      return { key: `stage-${i}`, label: `${i + 1}. ${group.map((s) => s.title).join(" & ")}`, task: group.map((s) => s.question).join("\n") };
    });
  }
  const tasks = "candidateTasks" in item ? item.candidateTasks : [];
  if (tasks.length >= 4) {
    const count = Math.min(6, tasks.length);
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