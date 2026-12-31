import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { StationExhibits, stationExhibitId, visibleStationExhibits, type StationExhibit } from '@/components/studio/StationExhibits';

const rows: StationExhibit[] = JSON.parse(readFileSync('exam-bank/exam-studio/exhibits/index.json', 'utf8'));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('explicit station teaching exhibits', () => {
  it('uses the original station’s explicit generated twin in practice and mock without changing progress IDs', () => {
    const item = { sid: 'ORIGINAL-CCE-033', generatedSource: { sid: 'CCE-00620' } };
    expect(visibleStationExhibits(rows, stationExhibitId(item), false)).toHaveLength(1);
    expect(item.sid).toBe('ORIGINAL-CCE-033');
    expect(stationExhibitId({ sid: 'CCE-00620' })).toBe('CCE-00620');
    expect(stationExhibitId({ sid: 'unrelated', generatedSource: null })).toBe('unrelated');
  });
  it('attaches exactly 35 existing station IDs, not broad keyword fallbacks', () => {
    expect(rows).toHaveLength(35);
    expect(new Set(rows.map(row => row.stationId)).size).toBe(35);
    expect(visibleStationExhibits(rows, 'CCE-00155', true)).toEqual([]); // Normal CT in this SAH case must not get a positive scan.
    expect(visibleStationExhibits(rows, 'unrelated-station', true)).toEqual([]);
  });
  it('keeps scans from another patient out of candidate material', () => {
    expect(visibleStationExhibits(rows, 'CCE-00166', false)).toEqual([]);
    expect(visibleStationExhibits(rows, 'CCE-00166', true)).toHaveLength(1);
    expect(rows.filter(row => row.kind === 'radiology').every(row => row.reviewOnly && row.caption.includes('different patient'))).toBe(true);
  });
  it('releases ECGs on material request without exposing diagnostic captions or sources', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => rows }));
    render(<StationExhibits stationId="CCE-00620" />);
    expect(await screen.findByRole('img', { name: 'Exhibit 1 — simulated lead II rhythm strip' })).toBeTruthy();
    expect(screen.queryByText(/Irregular ventricular intervals/)).toBeNull();
    expect(screen.queryByRole('link', { name: 'Source' })).toBeNull();
  });
  it('shows interpretation, attribution and limits only in review', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => rows }));
    render(<StationExhibits stationId="CCE-00166" reviewed />);
    expect(await screen.findByRole('img', { name: 'CT teaching exhibit 1' })).toBeTruthy();
    expect(screen.getByText(/Hyperdense intraparenchymal/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Source' }).getAttribute('href')).toContain('commons.wikimedia.org');
  });
  it('labels ECGs as simulations and preserves calibrated six-second geometry', () => {
    const ecgs = rows.filter(row => row.kind === 'ecg');
    expect(ecgs).toHaveLength(19);
    for (const row of ecgs) {
      const svg = readFileSync(`public${row.src}`, 'utf8');
      expect(svg).toContain('25 mm/s · 10 mm/mV');
      expect(svg).toContain('not a patient recording');
      expect(svg).toContain('viewBox="0 0 750 300"');
    }
  });
  it('gives genetic counselling stations a wordless family tree; the pattern is named only in the review note', () => {
    const trees = rows.filter(row => row.kind === 'pedigree');
    expect(trees).toHaveLength(10);
    for (const row of trees) {
      const svg = readFileSync('public' + row.src, 'utf8');
      expect(svg).not.toContain('<text');
      expect(row.caption).not.toMatch(/dominant|recessive|X-linked/i);
      expect(row.interpretation).toMatch(/dominant|recessive/i);
    }
    expect(trees.find(row => row.stationId === 'OSCE-00727')?.src).toContain('pedigree-xlr');
    expect(trees.find(row => row.stationId === 'CCE-00487')?.src).toContain('pedigree-ar');
    expect(trees.find(row => row.stationId === 'CCE-00379')?.src).toContain('pedigree-ad');
  });
});