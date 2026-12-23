import { describe, expect, it } from 'vitest';
import { workingTasks } from '@/lib/stationWorkingPad';
import type { CceStation } from '@/lib/exam-types';

const station = { candidateTasks: [], stages: [] } as unknown as CceStation;
describe('4–5 station answer tasks', () => {
  it('provides four working domains for an original broad task', () => {
    expect(workingTasks(station)).toHaveLength(4);
  });
  it('combines seven original stages into 4 or 5 answer tasks without dropping questions', () => {
    const stages = Array.from({ length: 7 }, (_, i) => ({ id: String(i), title: `Stage ${i}`, question: `Original question ${i}`, disclosure: '', checklist: [] }));
    const tasks = workingTasks({ ...station, stages });
    expect([4, 5]).toContain(tasks.length);
    for (const stage of stages) expect(tasks.some((task) => task.task.includes(stage.question))).toBe(true);
  });
});
import { progressiveSteps, stepPrompt, autoDetected } from '@/lib/stationWorkingPad';
describe('progressive station tasks', () => {
  const st = {
    ...station, patientPrompts: [], candidateTasks: ['Take a focused history', 'Examine', 'Explain diagnosis', 'Plan management and safety-netting'],
    checklist: [{ criterion: 'Asks about jaw claudication and visual loss', marks: 2, detail: '' }, { criterion: 'Arranges urgent same-day ESR CRP and escalation', marks: 2, detail: '' }],
  } as unknown as CceStation;
  it('shows an indirect prompt when the task answer misses its checklist', () => {
    const steps = progressiveSteps(st);
    const s = steps.find((x) => x.checks.length)!;
    expect(stepPrompt(s, 'I would say hello')).not.toBeNull();
  });
  it('moves on without a prompt when the checklist is covered', () => {
    const steps = progressiveSteps(st);
    const s = steps.find((x) => x.checks.some((c) => /claudication/.test(c.criterion)))!;
    const full = s.checks.map((c) => c.criterion).join(' ');
    expect(stepPrompt(s, full)).toBeNull();
  });
  it('pre-ticks checklist items found in the answers', () => {
    expect(autoDetected(st, 'urgent same-day ESR CRP escalation arranged')).toEqual([1]);
  });
});

import { taskJobs, joinJobAnswers } from "@/lib/stationWorkingPad";
describe("crowded tasks are worked one job at a time (owner, 23 Dec 2026)", () => {
  it("splits a task of five or more jobs into its own words, in order", () => {
    const task = "Take a focused history.\nExamine the patient.\nInterpret the result.\nExplain the plan.\nArrange follow-up.";
    expect(taskJobs(task)).toEqual(["Take a focused history.", "Examine the patient.", "Interpret the result.", "Explain the plan.", "Arrange follow-up."]);
    expect(taskJobs(task)!.join("\n")).toBe(task);
  });
  it("leaves a task with four or fewer jobs as one answer box", () => {
    expect(taskJobs("Take a focused history.\nExamine the patient.\nExplain the plan.\nArrange follow-up.")).toBeNull();
    expect(taskJobs("")).toBeNull();
  });
  it("joins the job answers into the one answer that is marked", () => {
    expect(joinJobAnswers(["history taken ", "", "plan explained"])).toBe("history taken\nplan explained");
  });
  it("splits one sentence listing five or more jobs under one verb, and never a sentence carrying case facts", () => {
    expect(taskJobs("Discuss initial assessment, history, examination, differentials, investigations, immediate management, complications and subsequent care."))
      .toEqual(["Discuss initial assessment.", "Discuss history.", "Discuss examination.", "Discuss differentials.", "Discuss investigations.", "Discuss immediate management.", "Discuss complications.", "Discuss subsequent care."]);
    expect(taskJobs("Assess the patient and explain the significance of the presented findings: Remote clinic; BP 82/48, boggy uterus, blood loss, pallor and tachycardia")).toBeNull();
  });
});
