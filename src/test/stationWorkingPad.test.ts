import { describe, expect, it } from 'vitest';
import { workingTasks } from '@/lib/stationWorkingPad';
import type { CceStation } from '@/lib/exam-types';

const station = { candidateTasks: [], stages: [] } as unknown as CceStation;
describe('4–6 station answer tasks', () => {
  it('provides four working domains for an original broad task', () => {
    expect(workingTasks(station)).toHaveLength(4);
  });
  it('combines seven original stages into six boxes without dropping tasks', () => {
    const stages = Array.from({ length: 7 }, (_, i) => ({ id: String(i), title: `Stage ${i}`, question: `Original question ${i}`, disclosure: '', checklist: [] }));
    const tasks = workingTasks({ ...station, stages });
    expect(tasks).toHaveLength(6);
    for (const stage of stages) expect(tasks.some((task) => task.task.includes(stage.question))).toBe(true);
  });
});