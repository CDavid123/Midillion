import {describe, expect, it} from 'vitest';
import {ICON_SIZE, iconPixels} from './icons';
import type {IconName} from './verdict';

const names: IconName[] = ['zzz', 'question', 'compass', 'crowd', 'target', 'nearly', 'star'];

describe('iconPixels', () => {
  it('is a 12 by 12 grid with some colour for every icon', () => {
    for (const name of names) {
      const grid = iconPixels(name);
      expect(grid).toHaveLength(ICON_SIZE);
      for (const row of grid) expect(row).toHaveLength(ICON_SIZE);
      expect(grid.flat().filter((p) => p !== null).length, name).toBeGreaterThan(12);
    }
  });
  it('gives each icon its own picture', () => {
    const seen = new Set(names.map((n) => JSON.stringify(iconPixels(n))));
    expect(seen.size).toBe(names.length);
  });
});
