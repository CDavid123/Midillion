import {describe, expect, it} from 'vitest';
import {terrainProfile} from './terrain';

describe('terrainProfile', () => {
  it('is the same for the same seed and different for another', () => {
    expect(terrainProfile(1, 160, 0, 14)).toEqual(terrainProfile(1, 160, 0, 14));
    expect(terrainProfile(1, 160, 0, 14)).not.toEqual(terrainProfile(2, 160, 0, 14));
  });

  it('has one value per column, inside base plus or minus the amplitude', () => {
    const p = terrainProfile(9, 160, 40, 14);
    expect(p).toHaveLength(160);
    for (const v of p) {
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(26);
      expect(v).toBeLessThanOrEqual(54);
    }
  });

  it('is smooth: neighbouring columns differ by at most 2, and the ends join', () => {
    for (const seed of [1, 2, 3, 77, 1234]) {
      const p = terrainProfile(seed, 160, 0, 16);
      for (let x = 0; x < p.length; x++) {
        expect(Math.abs(p[x]! - p[(x + 1) % p.length]!)).toBeLessThanOrEqual(2);
      }
    }
  });

  it('copes with very short lengths', () => {
    expect(terrainProfile(1, 4, 0, 5)).toHaveLength(4);
  });
});
