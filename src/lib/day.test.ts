import {describe, expect, it} from 'vitest';
import {dayNumber, msUntilMidnight} from './day';

describe('dayNumber', () => {
  it('is 1 all through the launch day, in local time', () => {
    expect(dayNumber(new Date(2026, 10, 17, 0, 0))).toBe(1);
    expect(dayNumber(new Date(2026, 10, 17, 23, 59))).toBe(1);
  });
  it('moves to 2 at the next local midnight and never goes below 1', () => {
    expect(dayNumber(new Date(2026, 10, 18, 0, 0))).toBe(2);
    expect(dayNumber(new Date(2020, 0, 1))).toBe(1);
  });
  it('adds exactly 1 across a year change and across daylight saving changes', () => {
    expect(dayNumber(new Date(2027, 0, 1, 0, 1)) - dayNumber(new Date(2026, 11, 31, 23, 59))).toBe(1);
    for (const [m, d] of [[2, 13], [2, 27], [2, 28], [9, 23], [9, 30], [10, 6]] as const) {
      expect(dayNumber(new Date(2027, m, d + 1, 12)) - dayNumber(new Date(2027, m, d, 12))).toBe(1);
    }
  });
});

describe('msUntilMidnight', () => {
  it('is between 0 and one day', () => {
    const ms = msUntilMidnight(new Date(2026, 10, 17, 13, 30));
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThanOrEqual(86_400_000);
  });
});
