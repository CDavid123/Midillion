import {describe, expect, it} from 'vitest';
import {markersFor} from './markers';
import {scoreRank} from './score';

describe('markersFor', () => {
  it('stands a flag at each tier distance, with the bullseye flag where the middle band starts', () => {
    const flags = markersFor(0, 100, 7000).filter((m) => m.kind === 'flag');
    expect(flags.map((f) => f.metres)).toEqual([250, 500, 800, 1000]);
    expect(scoreRank(10).score).toBeGreaterThanOrEqual(80);
  });
  it('adds a post for each whole kilometre crossed by the launch, measured from its start', () => {
    const posts = markersFor(1850, 900, 7000).filter((m) => m.kind === 'post');
    expect(posts).toEqual([{metres: 150, kind: 'post', label: '2 KM'}]);
    expect(markersFor(1000, 400, 7000).some((m) => m.kind === 'post')).toBe(false);
  });
  it('puts the arch at the end of a perfect trip only', () => {
    expect(markersFor(6000, 1000, 7000).find((m) => m.kind === 'arch')?.metres).toBe(1000);
    expect(markersFor(5900, 1000, 7000).some((m) => m.kind === 'arch')).toBe(false);
  });
});
