import {describe, expect, it} from 'vitest';
import {BIOMES_PER_DAY, routeForDay} from './route';

const ids = (day: number) => routeForDay(day).map((b) => b.id);

describe('routeForDay', () => {
  it('has five different biomes', () => {
    for (let day = 1; day <= 40; day++) {
      expect(ids(day)).toHaveLength(BIOMES_PER_DAY);
      expect(new Set(ids(day)).size).toBe(BIOMES_PER_DAY);
    }
  });

  it('is the same every time for the same day', () => {
    expect(ids(7)).toEqual(ids(7));
  });

  it('changes from one day to the next', () => {
    for (let day = 1; day < 60; day++) expect(ids(day)).not.toEqual(ids(day + 1));
  });

  it('handles odd input', () => {
    expect(routeForDay(0)).toHaveLength(BIOMES_PER_DAY);
    expect(routeForDay(-3)).toHaveLength(BIOMES_PER_DAY);
  });
});
