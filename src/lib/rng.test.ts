import {describe, expect, it} from 'vitest';
import {mulberry32, seededShuffle} from './rng';

describe('mulberry32', () => {
  it('gives numbers from 0 up to but not including 1, the same for the same seed', () => {
    const a = mulberry32(5);
    const b = mulberry32(5);
    for (let i = 0; i < 100; i++) {
      const v = a();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      expect(v).toBe(b());
    }
  });
});

describe('seededShuffle', () => {
  const items = Array.from({length: 30}, (_, i) => i);
  it('is a permutation and leaves its input alone', () => {
    const out = seededShuffle(items, 3);
    expect([...out].sort((x, y) => x - y)).toEqual(items);
    expect(items[0]).toBe(0);
  });
  it('is the same for one seed and different for another', () => {
    expect(seededShuffle(items, 3)).toEqual(seededShuffle(items, 3));
    expect(seededShuffle(items, 3)).not.toEqual(seededShuffle(items, 4));
  });
});
