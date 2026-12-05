import { test, expect } from 'bun:test';
import { mergeAdditions } from './enrich-presentations.mjs';
test('keeps existing items and appends only new ones', () => {
  const s = { safetyNet: ['Return in 24 h'], differentials: { common: ['A'] } };
  const [o, ch] = mergeAdditions(s, { safetyNet: ['return in 24 h', 'New'], differentials: { common: ['B'] } });
  expect(o.safetyNet).toEqual(['Return in 24 h', 'New']);
  expect(o.differentials.common).toEqual(['A', 'B']);
  expect(ch).toEqual(['safetyNet', 'differentials.common']);
});
test('rejects additions with a different row shape', () => {
  const [o] = mergeAdditions({ drugs: [{ drug: 'x' }] }, { drugs: ['y'] });
  expect(o.drugs).toEqual([{ drug: 'x' }]);
});
