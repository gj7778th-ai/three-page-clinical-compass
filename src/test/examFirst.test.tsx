import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { mergeEmqBanks, mergeItemEdit, type Item } from '@/lib/examStudio';
import { originalItem } from '@/lib/originalStudio';
import { StationCaseTabs, practicePrompts } from '@/components/studio/StationCaseTabs';
import { scoreShortMenu, type CcfpBank } from '@/lib/ccfpPractice';

const row = (id: string, length: number, options = ['A', 'B']): Item => ({ id, sid: id, level: 'Difficult', theme: 'Shared theme', options,
  vignettes: Array.from({ length }, (_, i) => ({ stem: `Case ${i}`, answer_index: i % options.length })) });

describe('Complete EMQ selection', () => {
  it('moves the whole twin option/key set while preserving the original progress identifier', () => {
    const original: Item = { ...row('E1', 4), sid: 'ORIGINAL-E1' };
    const twin: Item = { ...row('E1', 9, ['new A', 'new B', 'new C']), sid: 'EMQ-00500' };
    const [selected] = mergeEmqBanks([original], [twin]);
    expect(selected?.sid).toBe('ORIGINAL-E1');
    expect(selected?.['options']).toEqual(twin['options']);
    expect(selected?.['vignettes']).toEqual(twin['vignettes']);
    expect(original['vignettes']).toHaveLength(4);
    expect(twin.sid).toBe('EMQ-00500');
  });
  it('does not replace a sound original or a mismatched/invalid twin', () => {
    expect(mergeEmqBanks([row('E1', 8)], [row('E1', 9)])[0]?.['vignettes']).toHaveLength(8);
    expect(mergeEmqBanks([row('E1', 4)], [{ ...row('E1', 9), theme: 'Other theme' }])[0]?.['vignettes']).toHaveLength(4);
    const invalid = { ...row('E1', 9), vignettes: [{ stem: 'Invalid', answer_index: 99 }, ...Array.from({ length: 8 }, () => ({ stem: 'Case', answer_index: 0 }))] };
    expect(mergeEmqBanks([row('E1', 4)], [invalid])[0]?.['vignettes']).toHaveLength(4);
  });
  it('keeps saved editor corrections authoritative after selection', () => {
    const selected = mergeEmqBanks([row('E1', 4)], [row('E1', 9)])[0]!;
    mergeItemEdit(selected, JSON.stringify({ theme: 'Owner correction', sid: 'forbidden' }));
    expect(selected['theme']).toBe('Owner correction');
    expect(selected.sid).toBe('E1');
  });
  it('extends exactly 203 actual originals with no duplicate twin rows', () => {
    const originals = (JSON.parse(readFileSync('exam-bank/studio-original/emq.json', 'utf8')) as Record<string, unknown>[]).map(item => originalItem(item, 'emq'));
    const generated = readdirSync('exam-bank/exam-studio').filter(file => /^emq-\d+\.json$/.test(file)).sort()
      .flatMap(file => (JSON.parse(readFileSync(`exam-bank/exam-studio/${file}`, 'utf8')) as { items: Item[] }).items);
    const selected = mergeEmqBanks(originals, generated);
    expect(selected.filter(item => item['extendedSourceSid'])).toHaveLength(203);
    expect(selected).toHaveLength(682);
    expect(selected.filter(item => Array.isArray(item['vignettes']) && item['vignettes'].length < 8)).toHaveLength(11);
    for (const item of selected.filter(entry => entry['extendedSourceSid'])) {
      for (const vignette of item['vignettes'] as { answer_index: number }[]) expect(vignette.answer_index).toBeLessThan((item['options'] as string[]).length);
    }
  });
});

describe('Station case tabs', () => {
  it('keeps examiner narrative and role-player material hidden from candidates', () => {
    render(<StationCaseTabs scenario="Patient attends with discomfort." narrative="SECRET diagnosis key" patientScript="SECRET role-player" expected="SECRET model" prompts={[{ prompt: 'SECRET prompt', tests: 'SECRET point' }]} markingPoints={['SECRET mark']} />);
    expect(screen.queryByRole('tab', { name: 'Examiner Instructions' })).toBeNull();
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Station Overview', 'Patient Summary', 'Case Materials', 'Station Tasks']);
    for (const tab of screen.getAllByRole('tab')) { fireEvent.click(tab); expect(screen.queryByText(/SECRET/)).toBeNull(); }
    fireEvent.click(screen.getByRole('tab', { name: 'Case Materials' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('No case materials');
    cleanup();
  });
  it('makes authored patient and examiner material available on the examiner side', () => {
    render(<StationCaseTabs scenario="Patient attends." examiner narrative="Authored narrative" patientScript="Authored patient script" prompts={[{ prompt: 'Anything else?', tests: 'Asks about red flags' }]} />);
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Station Overview', 'Patient Summary', 'Case Materials', 'Examiner Instructions', 'Examiner Prompts', 'Marking & Assessment', 'Expected Responses']);
    fireEvent.click(screen.getByRole('tab', { name: 'Examiner Instructions' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Authored narrative');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Authored patient script');
    fireEvent.click(screen.getByRole('tab', { name: 'Examiner Prompts' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Asks about red flags');
    cleanup();
  });
  it('supplies three cues without inventing patient findings', () => {
    expect(practicePrompts('Source prompt')[0]).toBe('Source prompt');
    expect(practicePrompts('')).toHaveLength(3);
  });
});

describe('CCFP source adaptations', () => {
  const bank = JSON.parse(readFileSync('exam-bank/exam-studio/ccfp-practice.json', 'utf8')) as CcfpBank;
  it('preserves the expanded 400-item bank from both CCE/OSCE and KFP sources', () => {
    expect(bank.counts).toEqual({ soo: 200, samp: 200 });
    expect(new Set(bank.items.map(item => item.id)).size).toBe(400);
    expect(new Set(bank.items.filter(item => item.format === 'soo').map(item => item.source.format))).toEqual(new Set(['cce', 'osce']));
    expect(new Set(bank.items.filter(item => item.format === 'samp').map(item => item.source.format))).toEqual(new Set(['kfp', 'stamps']));
  });
  it('preserves every source scenario, option and key and has three SOO prompts', () => {
    for (const item of bank.items) {
      const file = item.source.file!;
      const payload = JSON.parse(readFileSync(file.startsWith('public/') ? file.replace(/^public\//, 'exam-bank/') : `exam-bank/exam-studio/${file}`, 'utf8')) as { items: Item[] } | Item[];
      const source = (Array.isArray(payload) ? payload : payload.items).find(row => (row['id'] === item.source.sid || row.sid === item.source.sid))!;
      expect(item.scenario).toBe(source['scenario']);
      if (item.format === 'samp') {
        if (item.source.format === 'stamps') {
          const part = (source['parts'] as { options: string[]; correctIndex: number }[])[0]!;
          expect(item.options).toEqual(part.options); expect(item.correctIndices).toEqual([part.correctIndex]);
        } else { expect(item.options).toEqual(source['options']); expect(item.correctIndices).toEqual(source['correct_indices'] ?? source['correctIndices']); }
        expect(item.answerCount).toBe(item.correctIndices?.length);
      } else {
        expect(item.prompts).toHaveLength(3); expect(item.concerns?.length).toBeGreaterThanOrEqual(1);
        expect(item.patientScript?.length).toBeGreaterThanOrEqual(2);
      }
      expect(item.warning).toContain('not independently verified');
    }
  });
  it('retains numeric weights from the original SOO practice checklist', () => {
    expect(bank.items.find(item => item.id === 'CCFP-SOO-CCE-00037')?.checklist).toContain('marks: 3');
  });
  it('rebuilds the additional source cases deterministically without rewriting the expanded bank', () => {
    const before = readFileSync('exam-bank/exam-studio/ccfp-practice.json', 'utf8');
    expect(execFileSync('bun', ['scripts/build-ccfp-additional.mjs', '--check'], { encoding: 'utf8' })).toContain('"total":100');
    expect(readFileSync('exam-bank/exam-studio/ccfp-practice.json', 'utf8')).toBe(before);
  });
  it('scores over-selection zero and ordinary partial selections proportionally', () => {
    expect(scoreShortMenu([0, 1, 2], [0, 1], 2)).toBe(0);
    expect(scoreShortMenu([0], [0, 1], 2)).toBe(0.5);
    expect(scoreShortMenu([0, 1], [0, 1], 2)).toBe(1);
    expect(scoreShortMenu([], [], 2)).toBe(0);
  });
});
