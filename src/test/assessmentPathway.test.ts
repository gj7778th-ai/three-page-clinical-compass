import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { assessmentPathway } from '@/lib/assessmentPathway';
import { withPresentationNumber, type Presentation } from '@/lib/presentations';
describe('source-preserving pathway completion', () => {
  it('fills all sixty missing pathways from each sheet’s existing actions or answer cues', () => {
    let filled = 0;
    for (const file of readdirSync('src/data/pres').filter(f => f.endsWith('.json'))) {
      const p = JSON.parse(readFileSync(`src/data/pres/${file}`, 'utf8')) as Presentation;
      const result = assessmentPathway(p);
      expect(result.steps.length, file).toBeGreaterThan(0);
      if (p.pathway?.length) expect(result.steps).toEqual(p.pathway);
      else { filled++; expect(['actions', 'assessment']).toContain(result.origin); }
    }
    expect(filled).toBe(60);
  });
  it('does not create clinical statements or borrow another condition’s pathway', () => {
    const p = { pathway: [], template: { questionLinks: [{ q: 'Authored question?', answers: [{ answer: 'Authored answer', pointsTo: 'Authored possibility', why: 'Authored explanation' }] }] }, followUp: ['Authored review'] } as unknown as Presentation;
    expect(assessmentPathway(p)).toEqual({ origin: 'assessment', steps: ['Authored question? — Authored answer → Authored possibility → Authored explanation', 'Authored review'] });
    expect(p.pathway).toEqual([]);
  });
  it('keeps an intentionally absent pathway absent when no source material exists', () => {
    expect(assessmentPathway({ pathway: [], template: {}, followUp: [] } as unknown as Presentation)).toEqual({ steps: [], origin: 'none' });
  });
  it('recovers the missing culturally appropriate consultation goals from its own subtitle', () => {
    const raw = JSON.parse(readFileSync('src/data/pres/1204.json', 'utf8')) as Presentation;
    expect(raw.objectives).toBeUndefined();
    expect(withPresentationNumber(raw, 1204).objectives).toEqual([raw.subtitle]);
  });
});