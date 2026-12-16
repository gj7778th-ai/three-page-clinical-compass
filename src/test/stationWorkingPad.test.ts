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
