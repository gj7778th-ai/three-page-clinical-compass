import { describe, expect, it } from 'vitest';
import { stationModeChecks, caseModeTicks } from '@/lib/stationMode';
import type { CceStation } from '@/lib/exam-types';

describe('Candidate and examiner marking modes', () => {
  const item = { checklist: [{ criterion: 'Arranges urgent same-day ESR CRP and escalation', marks: 2, detail: '' }] } as unknown as CceStation;
  it('candidate mode detects answer coverage, not examiner ticks', () => {
    expect(stationModeChecks(item, 'urgent same-day ESR CRP escalation arranged', false, [])).toEqual([0]);
    expect(stationModeChecks(item, 'Hello', false, [0])).toEqual([]);
  });
  it('examiner mode retains manual ticks even with blank candidate answers', () => {
    expect(stationModeChecks(item, '', true, [0])).toEqual([0]);
    expect(stationModeChecks(item, 'urgent same-day ESR CRP escalation arranged', true, [])).toEqual([]);
  });
  const tasks = [{ points: ['Withhold SGLT2 inhibitor and start insulin infusion'] }];
  it('CBD and PESCI candidate modes detect answer coverage', () => {
    expect(caseModeTicks(tasks, ['Withhold SGLT2 inhibitor and start insulin infusion'], false, {})).toEqual({ '0-0': true });
    expect(caseModeTicks(tasks, ['Reassure'], false, { '0-0': true })).toEqual({ '0-0': false });
  });
  it('CBD and PESCI examiner modes score the examiner checklist only', () => {
    expect(caseModeTicks(tasks, [''], true, { '0-0': true })).toEqual({ '0-0': true });
    expect(caseModeTicks(tasks, ['Withhold SGLT2 inhibitor and start insulin infusion'], true, {})).toEqual({ '0-0': false });
  });
});