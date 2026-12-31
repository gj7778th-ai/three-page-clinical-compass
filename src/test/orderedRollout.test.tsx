import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children?: ReactNode }) => <a>{children}</a>, useHydrated: () => true }));
vi.mock('@/lib/owner', () => ({ useAllOverrides: () => ({ data: [] }), useIsOwner: () => false, useIsOwnerOnly: () => false, useOverride: () => ({ data: null }), usePictureSlot: () => ({}) }));
import { ActionDisclosure } from '@/components/ActionDisclosure';
import { CascadingPrompts } from '@/components/studio/CascadingPrompts';
import { StationCaseTabs } from '@/components/studio/StationCaseTabs';
import { MasterSheet } from '@/components/MasterSheet';
import { MixedSheet } from '@/components/MixedSheet';
import { mergeCcfpBanks, type CcfpBank, type SupplementalCcfpBank } from '@/lib/ccfpPractice';
import { isFunctionalMedicinePicture, autoPicturesFor } from '@/lib/presentationPictures';
import { STATION_AI_ENABLED } from '@/lib/stationEvaluator';
import type { Presentation } from '@/lib/presentations';
afterEach(cleanup);
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));

describe('consulting-room actions', () => {
  it('starts collapsed, opens on request and omits empty actions', () => {
    const { container } = render(<><ActionDisclosure tone="emergency" title="RED actions" items={['Existing urgent action']} /><ActionDisclosure tone="well" title="Empty green" items={[]} /></>);
    const details = container.querySelector('details')!;
    expect(details.open).toBe(false);
    fireEvent.click(screen.getByText('RED actions'));
    expect(details.open).toBe(true);
    fireEvent.click(screen.getByText('RED actions'));
    expect(details.open).toBe(false);
    expect(screen.queryByText('Empty green')).toBeNull();
  });
  it('keeps asthma Amber wording in renumbered Step 17, not Step 1A', () => {
    const p = read('src/data/pres/0062.json');
    const dom = new DOMParser().parseFromString(renderToStaticMarkup(<MasterSheet p={p} />), 'text/html');
    expect(dom.querySelector('[data-step="1A"]')?.textContent).not.toContain('AMBER');
    const closing = dom.querySelector('[data-step="17"]')!;
    expect(closing.textContent).toContain('AMBER');
    for (const line of p.redesign.actionCard.amber) expect(closing.textContent).toContain(line);
  });
  it('puts mixed Amber in the existing final safety-netting section', () => {
    const p = { ...read('src/data/pres/1412.json'), number: 1412 } as Presentation;
    p.template = { ...p.template, safetyNet: { red: ['Authored red'], amber: ['Authored amber'], green: ['Authored green'] } };
    const dom = new DOMParser().parseFromString(renderToStaticMarkup(<MixedSheet p={p} />), 'text/html');
    expect(dom.querySelector('[data-step="3"]')?.textContent).not.toContain('Authored amber');
    expect(dom.querySelector('[data-step="15"]')?.textContent).toContain('Authored amber');
  });
});
describe('station resources and cascading prompts', () => {
  it('reveals 2 only after 1, and 3 only after 2; closing 1 conceals later tiers', () => {
    render(<CascadingPrompts prompts={['First authored cue', 'Second authored cue', 'Third authored cue']} />);
    expect(screen.queryByRole('button', { name: 'Prompt 2' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Prompt 1' }));
    expect(screen.getByText('First authored cue')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Prompt 3' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Prompt 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Prompt 3' }));
    expect(screen.getByText('Third authored cue')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Prompt 1' }));
    expect(screen.queryByText('Third authored cue')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Prompt 2' })).toBeNull();
  });
  it('retains additional authored cues inside tier 3 rather than deleting them', () => {
    render(<CascadingPrompts prompts={['One', 'Two', 'Three', 'Four']} />);
    for (const n of [1, 2, 3]) fireEvent.click(screen.getByRole('button', { name: `Prompt ${n}` }));
    expect(screen.getByText(/Three.*Four/s)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Prompt 4' })).toBeNull();
  });
  it('does not reveal examiner content before submission, even when the tab is opened', () => {
    const { rerender } = render(<StationCaseTabs scenario="Neutral case" candidateInstructions="Authored candidate task" narrative="PRIVATE examiner key" patientScript="PRIVATE role player" />);
    expect(screen.getByText(/Authored candidate task/)).toBeVisible();
    expect(screen.queryByRole('tab', { name: 'Examiner Instructions' })).toBeNull();
    expect(screen.queryByText(/PRIVATE/)).toBeNull();
    rerender(<StationCaseTabs scenario="Neutral case" submitted narrative="PRIVATE examiner key" patientScript="PRIVATE role player" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Examiner Instructions' }));
    expect(screen.getByText('PRIVATE examiner key')).toBeVisible();
    expect(screen.getByText('PRIVATE role player')).toBeVisible();
  });
  it('leaves future AI inactive', () => expect(STATION_AI_ENABLED).toBe(false));
});
describe('CCFP main bank and further source cases', () => {
  const primary = read('exam-bank/exam-studio/ccfp-practice.json') as CcfpBank;
  const supplemental = read('exam-bank/exam-studio/soo-samp-practice.json') as SupplementalCcfpBank;
  const additional = read('exam-bank/exam-studio/ccfp-additional.json') as SupplementalCcfpBank;
  it('preserves all unique existing IDs and adds fifty SOO and fifty SAMP source cases', () => {
    const combined = mergeCcfpBanks(mergeCcfpBanks(primary, supplemental), additional);
    expect(combined.counts).toEqual({ soo: 450, samp: 450 });
    expect(new Set(combined.items.map(i => i.id)).size).toBe(900);
    for (const item of [...primary.items, ...supplemental.items, ...additional.items]) {
      const effective = combined.items.find(i => i.id === item.id)!;
      expect(effective.scenario).toBe(item.scenario);
      expect(effective.options).toEqual(item.options);
      expect(effective.correctIndices).toEqual(item.correctIndices);
    }
  });
  it('does not include an exact source task or identifier twice', () => {
    const duplicate = { ...supplemental.items[0]!, id: 'Different ID', source: primary.items[0]!.source, format: primary.items[0]!.format };
    const combined = mergeCcfpBanks(primary, { ...supplemental, items: [duplicate] });
    expect(combined.items).toHaveLength(primary.items.length);
  });
  it('copies the new scenarios, options, answer limits and keys from the actual source', () => {
    expect(additional.items).toHaveLength(100);
    for (const item of additional.items) {
      const source = read(`exam-bank/exam-studio/${item.source.file}`).items.find((s: Record<string, unknown>) => s['sid'] === item.source.sid)!;
      expect(item.scenario).toBe(source.scenario);
      if (item.format === 'samp') {
        expect(item.options).toEqual(source.options);
        expect(item.correctIndices).toEqual(source.correct_indices);
        expect(item.answerCount).toBe(item.correctIndices?.length);
      }
    }
    expect(execFileSync('bun', ['scripts/build-ccfp-additional.mjs', '--check'], { encoding: 'utf8' })).toContain('"total":100');
  });
});
describe('functional-medicine picture isolation', () => {
  it('removes conceptual root/branch pictures from presentation examination, retaining cannabis pictures', () => {
    expect(isFunctionalMedicinePicture('Sleep – Functional Medicine Root')).toBe(true);
    expect(isFunctionalMedicinePicture('Cannabis Plants, Products and Trichomes Infographic')).toBe(false);
    expect(autoPicturesFor(74, new Set(), 'examination').some(p => /Functional Medicine Root/.test(p.caption))).toBe(false);
  });
});

describe('three short Step 2 openings', () => {
  it('shows three opening questions with no separate fourth, preserving focused history', () => {
    const p = read('src/data/pres/0026.json');
    const dom = new DOMParser().parseFromString(renderToStaticMarkup(<MasterSheet p={p} />), 'text/html');
    const step = dom.querySelector('[data-step="2A"]')!;
    expect(step.querySelectorAll('.cp-opening > li')).toHaveLength(3);
    expect(step.querySelector('.cp-opening + .cp-asks')).toBeNull();
    expect(step.querySelectorAll('.cp-history-group').length).toBeGreaterThan(0);
  });
});
