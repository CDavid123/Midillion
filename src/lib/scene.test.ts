import {describe, expect, it} from 'vitest';
import {BIOMES} from '../data/biomes';
import {drawScene} from './scene';

// A stand-in for a canvas that records what is drawn and checks every number it is given.
function fakeContext() {
  const calls = {rects: 0, bad: 0};
  const ctx = new Proxy(
    {},
    {
      get(_t, prop) {
        if (prop === 'fillRect') {
          return (...a: number[]) => {
            calls.rects++;
            if (a.length !== 4 || a.some((n) => !Number.isFinite(n))) calls.bad++;
          };
        }
        return () => undefined;
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
  return {ctx, calls};
}

describe('drawScene', () => {
  it('draws every biome at several sizes and moments without a bad number', () => {
    for (const biome of BIOMES) {
      for (const [w, h] of [[160, 346], [480, 300], [520, 330]] as const) {
        for (const offset of [0, 37.5, 1000, 123456]) {
          const {ctx, calls} = fakeContext();
          drawScene(ctx, biome, offset, w, h, {thrust: offset > 100 ? 0.8 : 0, tick: Math.floor(offset), speed: 0.5});
          expect(calls.rects, biome.id).toBeGreaterThan(200);
          expect(calls.bad, `${biome.id} ${w}x${h} offset ${offset}`).toBe(0);
        }
      }
    }
  });

  it('draws without a traveller too', () => {
    const {ctx, calls} = fakeContext();
    drawScene(ctx, BIOMES[0]!, 0, 300, 200);
    expect(calls.rects).toBeGreaterThan(100);
  });
});
