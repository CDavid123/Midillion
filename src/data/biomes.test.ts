import {describe, expect, it} from 'vitest';
import {BIOMES} from './biomes';

const HEX = /^#[0-9a-f]{6}$/;

describe('BIOMES', () => {
  it('has at least 8 biomes with unique ids and names', () => {
    expect(BIOMES.length).toBeGreaterThanOrEqual(8);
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
    const kinds = ['pine', 'round-tree', 'palm', 'cactus', 'rock', 'acacia', 'reed', 'mesa', 'volcano'];
    const weather = ['snow', 'embers', 'dust', 'pollen', 'fireflies'];
    for (const b of BIOMES) {
      expect(b.props.length).toBeGreaterThanOrEqual(1);
      for (const k of b.props) expect(kinds).toContain(k);
      for (const c of b.flora) expect(c).toMatch(HEX);
      expect(weather).toContain(b.particles);
    }
  });

  it('gives every biome its own look (no two share all four layers)', () => {
    expect(new Set(BIOMES.map((b) => b.layers.join())).size).toBe(BIOMES.length);
  });
});
