import { describe, expect, it } from 'vitest';
import { examinerMarks, sidesFor, subtabsFor, visibility, CANDIDATE_TABS, EXAMINER_TABS } from '@/lib/examArrangement';
import { hasPatient, summaryRows, visibleSummary, NOT_STATED } from '@/lib/patientSummary';
import { caseMark, lineCount, sampCases, scoreWritten, type SampQuestion } from '@/lib/sampCases';
import type { CcfpItem } from '@/lib/ccfpPractice';
// @ts-expect-error development script without type declarations
import { caseFault, questionFault } from '../../scripts/build-ccfp-samp4.mjs';

describe('Candidate only and Candidate + Examiner arrangements', () => {
  it('gives self-practice one side with help prompts and no marking before submission', () => {
    expect(sidesFor('solo')).toEqual(['candidate']);
    expect(visibility('solo', 'candidate', false)).toEqual({ helpPrompts: true, examinerInstructions: false, examinerPrompts: false, marking: false, modelAnswers: false });
    expect(subtabsFor('solo', 'candidate', false)).toEqual(CANDIDATE_TABS);
    expect(examinerMarks('solo')).toBe(false);
  });
  it('keeps prompts, marking and model answers on the examiner side of a two-person exam', () => {
    expect(sidesFor('paired')).toEqual(['candidate', 'examiner']);
    const candidate = visibility('paired', 'candidate', false);
    expect(Object.values(candidate).every((v) => v === false)).toBe(true);
    expect(visibility('paired', 'examiner', false)).toMatchObject({ helpPrompts: false, examinerPrompts: true, marking: true, modelAnswers: true });
    expect(subtabsFor('paired', 'examiner', false)).toEqual(EXAMINER_TABS);
    expect(examinerMarks('paired')).toBe(true);
  });
  it('opens the review for everyone after submission', () => {
    expect(subtabsFor('solo', 'candidate', true)).toEqual(EXAMINER_TABS);
    expect(visibility('paired', 'candidate', true).modelAnswers).toBe(true);
  });
});

describe('Patient Summary table', () => {
  const text = 'Tom Reid is a 54-year-old farmer who presents to a rural clinic with chest tightness. He takes metformin 500 mg twice daily. He has no known allergies. BP 150/90 and pulse 88. If asked, the patient says he drinks daily.';
  it('fills rows only from the case wording and never repeats a sentence', () => {
    const rows = summaryRows(text);
    const stated = rows.filter((r) => r.stated);
    const lines = stated.filter((r) => r.label !== 'Patient' && r.label !== 'Setting').flatMap((r) => r.value.split('\n'));
    expect(lines.every((l) => text.includes(l))).toBe(true);
    expect(new Set(lines).size).toBe(lines.length);
    expect(rows.find((r) => r.label === 'Patient')!.value).toMatch(/54-year-old/);
    expect(rows.find((r) => r.label === 'Allergies')!.value).toContain('no known allergies');
    expect(rows.map((r) => r.value).join(' ')).not.toMatch(/If asked/);
  });
  it('hides empty rows from the candidate and marks them not stated for the examiner', () => {
    expect(visibleSummary(text, false).every((r) => r.stated)).toBe(true);
    const review = visibleSummary(text, true);
    expect(review).toHaveLength(9);
    expect(review.find((r) => r.label === 'Investigation results')!.value).toBe(NOT_STATED);
  });
  it('has no summary for a station without a patient', () => {
    expect(hasPatient('A colleague asks you to backdate a certificate. Discuss your professional obligations.')).toBe(false);
    expect(hasPatient(text)).toBe(true);
  });
});

describe('SAMP: one scenario, four questions, two answer formats', () => {
  const item = (id: string, sid: string, part: number, fmt: 'stamps' | 'kfp' = 'stamps'): CcfpItem => ({ id, format: 'samp', title: `Bleeding — Part ${part + 1}`, scenario: 'Remote unit.', task: `Task ${part}`, options: ['Give oxygen', 'Call senior help', 'Discharge home'], answerCount: 2, correctIndices: [0, 1], explanation: 'x', warning: 'w', source: { format: fmt, sid, part } });
  it('groups parts of one source scenario into a single case and keeps the first id', () => {
    const cases = sampCases([item('A1', 'S1', 0), item('A2', 'S1', 1), item('A3', 'S1', 2), item('A4', 'S1', 3), item('K1', 'KFP-1', 0, 'kfp')]);
    expect(cases.map((c) => [c.id, c.questions.length])).toEqual([['A1', 4], ['K1', 1]]);
    expect(cases[0]!.title).toBe('Bleeding');
  });
  it('appends written questions after the original one, which stays Question 1', () => {
    const extra = { task: 'Next step? Select ONE.', options: ['a', 'b', 'c', 'd', 'e', 'f'], answerCount: 1, correctIndices: [2], explanation: 'y' };
    const c = sampCases([item('K1', 'KFP-1', 0, 'kfp')], { K1: [extra, extra, extra] })[0]!;
    expect(c.questions.map((q) => q.id)).toEqual(['K1', 'K1-Q2', 'K1-Q3', 'K1-Q4']);
    expect(c.questions[0]!.added).toBeUndefined();
  });
  it('marks written answers on the clinical point and ignores lines beyond the number asked', () => {
    const q: SampQuestion = { id: 'q', task: '', options: ['Give high-flow oxygen', 'Call senior obstetric help', 'Discharge home'], answerCount: 2, correctIndices: [0, 1], explanation: '' };
    expect(lineCount(q)).toBe(2);
    expect(scoreWritten(['I would start oxygen at high-flow', 'get senior obstetric help urgently'], q)).toBe(1);
    expect(scoreWritten(['oxygen high-flow', ''], q)).toBe(0.5);
    expect(scoreWritten(['reassure', 'observe', 'senior obstetric help'], q)).toBe(0);
    expect(caseMark([1, 0.5, 0, 1])).toBe(63);
  });
  it('rejects written questions that break the short-menu rules', () => {
    const good = { task: 'Which investigation is most useful now? Select ONE.', options: ['ECG', 'Chest radiograph', 'Troponin', 'D-dimer', 'Full blood count', 'Spirometry'], answerCount: 1, correctIndices: [0], explanation: 'An ECG is the first test because it changes immediate management, whereas a chest radiograph would delay it for little gain.' };
    expect(questionFault(good)).toBeNull();
    expect(questionFault({ ...good, correctIndices: [0, 1] })).toBe('keys do not match answer count');
    expect(questionFault({ ...good, options: [...good.options.slice(0, 5), 'All of the above'] })).toBe('all/none of the above');
    expect(questionFault(good, [good.task])).toBe('repeats an earlier task');
    expect(caseFault({ questions: [{ task: 'First task' }] }, [good, good])).toBe('not four questions');
  });
});
