import {describe, expect, it} from 'vitest';
import {BIOMES_PER_DAY, routeForDay} from './route';

const ids = (day: number) => routeForDay(day).map((b) => b.id);

describe('routeForDay', () => {
  it('has seven different biomes', () => {
    for (let day = 1; day <= 40; day++) {
      expect(ids(day)).toHaveLength(BIOMES_PER_DAY);
      expect(new Set(ids(day)).size).toBe(BIOMES_PER_DAY);
    }
  });

  it('starts on the plains and never gets calmer', () => {
    for (let day = 1; day <= 40; day++) {
      const route = routeForDay(day);
      expect(route[0]!.id).toBe('plains');
      for (let i = 1; i < route.length; i++) expect(route[i]!.interest).toBeGreaterThanOrEqual(route[i - 1]!.interest);
    }
  });

  it('is the same every time for the same day', () => {
    expect(ids(7)).toEqual(ids(7));
  });

  it('mostly changes from one day to the next', () => {
    let same = 0;
    for (let day = 1; day < 60; day++) if (ids(day).join() === ids(day + 1).join()) same++;
    expect(same).toBeLessThanOrEqual(8);
    expect(new Set(Array.from({length: 60}, (_, d) => ids(d + 1).join())).size).toBeGreaterThanOrEqual(15);
  });

  it('handles odd input', () => {
    expect(routeForDay(0)).toHaveLength(BIOMES_PER_DAY);
    expect(routeForDay(-3)).toHaveLength(BIOMES_PER_DAY);
  });
});

import {biomeIndexAt} from './route';

describe('biomeIndexAt', () => {
  const route = routeForDay(1);
  it('keeps poor trips on the plains and sends perfect trips to the last biome', () => {
    expect(biomeIndexAt(route, 0)).toBe(0);
    expect(biomeIndexAt(route, 700)).toBe(0);
    expect(biomeIndexAt(route, 3500)).toBe(4);
    expect(biomeIndexAt(route, 4999)).toBe(route.length - 2);
    expect(biomeIndexAt(route, 5000)).toBe(route.length - 1);
    expect(biomeIndexAt(route, 7000)).toBe(route.length - 1);
    expect(biomeIndexAt(route, -5)).toBe(0);
  });
});
