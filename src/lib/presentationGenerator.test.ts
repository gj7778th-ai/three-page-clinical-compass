import { describe, expect, it } from 'vitest';
import { checkSheet } from '../../scripts/generate-presentations.mjs';
import { buildWorklist } from '../../scripts/presentation-worklist.mjs';

const good = { number: 5, history: { mnemonic: 'SOCRATES' }, discriminators: ['a'], masquerades: ['b'], notToBeMissed: ['c'], gpDomains: ['d'], drugs: [{ drug: 'paracetamol' }], references: ['1', '2', '3'] };
describe('AI presentation checks', () => {
  it('passes a complete sheet', () => expect(checkSheet(good, { n: 5 })).toEqual([]));
  it('requires SOCRATES first', () => expect(checkSheet({ ...good, history: { mnemonic: 'OPQRST' } }, { n: 5 })).toContain('history must start with SOCRATES'));
  it('rejects brand names', () => expect(checkSheet({ ...good, drugs: [{ drug: 'Panadol' }] }, { n: 5 })).toContain('brand name Panadol'));
  it('rejects a wrong number', () => expect(checkSheet(good, { n: 6 })).toContain('number mismatch'));
  it('accepts a semi-clinical sheet without forced SOCRATES or medicines', () => {
    expect(checkSheet({ ...good, presentationCategory: 'B', history: { mnemonic: 'Purpose' }, drugs: [], professionalSections: [{ title: 'Purpose', items: ['Discuss health-check goals.'] }], completionChecklist: ['Agree a result-review plan.'] }, { n: 5 })).toEqual([]);
  });
  it('rejects forced medicines on a non-clinical sheet', () => {
    expect(checkSheet({ ...good, presentationCategory: 'C', professionalSections: [{ title: 'Consent', items: ['Confirm authority.'] }], completionChecklist: ['Document consent.'] }, { n: 5 })).toContain('drugs requires an explicitly activated medicines module');
  });
  it('worklist never lists a presentation that already has a sheet', () => {
    const list = buildWorklist(process.cwd());
    expect(list.some((i: { n: number }) => i.n === 1)).toBe(false);
  });
});
