import {describe, expect, it} from 'vitest';
import {drawProp} from '../lib/props';
import {BIOMES} from './biomes';

const HEX = /^#[0-9a-f]{6}$/;

describe('BIOMES', () => {
  it('has at least 8 biomes with unique ids and names', () => {
    expect(BIOMES.length).toBeGreaterThanOrEqual(9);
    expect(new Set(BIOMES.map((b) => b.id)).size).toBe(BIOMES.length);
    expect(new Set(BIOMES.map((b) => b.name)).size).toBe(BIOMES.length);
  });

  it('uses valid colours: two sky colours, four layers, a ground and an accent', () => {
    for (const b of BIOMES) {
      expect(b.sky).toHaveLength(2);
      expect(b.layers).toHaveLength(4);
      for (const c of [...b.sky, ...b.layers, b.ground, b.accent]) expect(c).toMatch(HEX);
    }
  });

  it('has scenery, flora colours and weather for every biome', () => {
    const weather = ['snow', 'embers', 'dust', 'pollen', 'fireflies'];
    for (const b of BIOMES) {
      expect(b.props.length).toBeGreaterThanOrEqual(4);
      // Every kind of scenery, and the landmark, really draws something.
      for (const k of [...b.props, b.landmark]) {
        let rects = 0;
        const ctx = {fillRect: () => rects++, fillStyle: ''} as unknown as CanvasRenderingContext2D;
        drawProp(ctx, k, 0, 0, 1, {dark: '#000', light: '#fff', trunk: '#000', rock: '#000', accent: '#f00'});
        expect(rects, k).toBeGreaterThan(2);
      }
      expect(b.sun.color).toMatch(HEX);
      expect(new Set(BIOMES.map((x) => x.landmark)).size).toBe(BIOMES.length);
      for (const c of b.flora) expect(c).toMatch(HEX);
      expect(weather).toContain(b.particles);
    }
  });

  it('has an interest level from 0 to 5, with plains the calmest', () => {
    for (const b of BIOMES) {
      expect(b.interest).toBeGreaterThanOrEqual(0);
      expect(b.interest).toBeLessThanOrEqual(5);
    }
    expect(BIOMES.find((b) => b.id === 'plains')!.interest).toBe(0);
  });

  it('gives every biome its own look (no two share all four layers)', () => {
    expect(new Set(BIOMES.map((b) => b.layers.join())).size).toBe(BIOMES.length);
  });
});
