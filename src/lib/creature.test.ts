import {describe, expect, it} from 'vitest';
import {poseAt} from './creature';

describe('poseAt', () => {
  it('flies while thrusting', () => {
    expect(poseAt(0.5, 10, 1)).toBe('fly');
  });
  it('walks through its cycle when not thrusting, and walks faster at speed', () => {
    const slow = new Set(Array.from({length: 200}, (_, t) => poseAt(0, t, 0)));
    expect(slow.has('stand') && slow.has('stride') && slow.has('cross')).toBe(true);
    const countChanges = (speed: number) => {
      let n = 0;
      for (let t = 1; t < 120; t++) if (poseAt(0, t, speed) !== poseAt(0, t - 1, speed)) n++;
      return n;
    };
    expect(countChanges(1)).toBeGreaterThan(countChanges(0));
  });
});
