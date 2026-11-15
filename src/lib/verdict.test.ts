import {describe, expect, it} from 'vitest';
import {verdictFor} from './verdict';

describe('verdictFor', () => {
  it('names a pass', () => {
    expect(verdictFor({input: '', rank: null, score: 0, band: 'niche'})).toMatchObject({name: 'Napped', icon: 'zzz'});
  });
  it('names the middle, and a perfect hit', () => {
    expect(verdictFor({input: 'x', rank: 7, score: 93, band: 'middle'}).name).toBe('Bullseye');
    expect(verdictFor({input: 'x', rank: 7, score: 100, band: 'middle'}).name).toBe('Dead centre');
  });
  it('names close, obvious and the two kinds of niche', () => {
    expect(verdictFor({input: 'x', rank: 3, score: 60, band: 'close'}).name).toBe('Nearly there');
    expect(verdictFor({input: 'x', rank: 1, score: 10, band: 'obvious'}).name).toBe('Crowd favourite');
    expect(verdictFor({input: 'x', rank: null, score: 10, band: 'niche'}).name).toBe('Wild card');
    expect(verdictFor({input: 'x', rank: 14, score: 10, band: 'niche'}).name).toBe('Off the beaten path');
  });
  it('always gives a hint and one of the known icons', () => {
    const icons = ['zzz', 'question', 'compass', 'crowd', 'target', 'nearly', 'star'];
    for (const band of ['obvious', 'close', 'middle', 'niche'] as const) {
      const v = verdictFor({input: 'x', rank: 5, score: 50, band});
      expect(v.hint.length).toBeGreaterThan(3);
      expect(icons).toContain(v.icon);
    }
  });
});
