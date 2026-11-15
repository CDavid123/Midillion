import {describe, expect, it} from 'vitest';
import {approach, stepHop, streakLength, wrap} from './physics';

describe('approach', () => {
  it('moves toward the target without overshooting, at any frame time', () => {
    let v = 0;
    for (let i = 0; i < 60; i++) v = approach(v, 100, 1 / 60, 6);
    expect(v).toBeGreaterThan(60);
    expect(v).toBeLessThanOrEqual(100);
    expect(approach(0, 100, 1, 6)).toBeCloseTo(approach(approach(0, 100, 0.5, 6), 100, 0.5, 6), 6);
  });
  it('does not move when already there', () => {
    expect(approach(50, 50, 0.1, 6)).toBe(50);
  });
});

describe('wrap', () => {
  it('stays in range for positive and negative values', () => {
    expect(wrap(5, 3)).toBe(2);
    expect(wrap(-1, 3)).toBe(2);
    expect(wrap(6, 3)).toBe(0);
  });
});

describe('stepHop', () => {
  it('rises, falls and lands, then stays on the ground', () => {
    let h = {y: 0, v: 900};
    let peak = 0;
    for (let i = 0; i < 240; i++) {
      h = stepHop(h, 1 / 60);
      peak = Math.max(peak, h.y);
      expect(h.y).toBeGreaterThanOrEqual(0);
    }
    expect(peak).toBeGreaterThan(50);
    expect(h).toEqual({y: 0, v: 0});
  });
  it('does nothing on the ground', () => {
    expect(stepHop({y: 0, v: 0}, 0.1)).toEqual({y: 0, v: 0});
  });
});

describe('streakLength', () => {
  it('is zero when slow and grows with speed up to a limit', () => {
    expect(streakLength(100)).toBe(0);
    expect(streakLength(600)).toBeGreaterThan(streakLength(400));
    expect(streakLength(100000)).toBeLessThanOrEqual(260);
  });
});
