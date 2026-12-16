import { describe, expect, it } from 'vitest';
import { sameClinicalNumbers } from '../../scripts/exam-repair-rules';

describe('Clinical facts in stem repairs', () => {
  it('permits moving the same numbers into separate observation bullets', () => {
    expect(sameClinicalNumbers('45 years; BP 150/92, pulse 88, metformin 1 g', '45 years. Observations: pulse 88; BP 150/92. Medicines: metformin 1 g')).toBe(true);
  });
  it('rejects an invented dose or observation', () => {
    expect(sameClinicalNumbers('45 years; metformin 1 g', '45 years; metformin 2 g')).toBe(false);
  });
  it('rejects loss of an observation', () => {
    expect(sameClinicalNumbers('45 years; BP 150/92', '45 years; BP 150')).toBe(false);
  });
});