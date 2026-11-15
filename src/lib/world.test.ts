import {describe, expect, it} from 'vitest';
import {BIOMES} from '../data/biomes';
import {buildAll, PERIOD} from './layers';
import type {MakeSurface} from './layers';
import {launchPixels, launchProfile} from './launch';
import {markersFor} from './markers';
import {S, World} from './world';

// Stand-ins for canvases: they record every draw call and check each number is a real number.
const stats = {draws: 0, bad: 0};
function fakeCtx() {
  const gradient = {addColorStop: () => undefined};
  return new Proxy(
    {},
    {
      get(_t, prop) {
        if (prop === 'createLinearGradient') return () => gradient;
        return (...a: unknown[]) => {
          if (['fillRect', 'drawImage', 'rect'].includes(String(prop))) {
            stats.draws++;
            if (a.some((n) => typeof n === 'number' && !Number.isFinite(n))) stats.bad++;
          }
        };
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
}
const make: MakeSurface = (w, h) => ({canvas: {width: Math.round(w), height: Math.round(h)} as unknown as HTMLCanvasElement, ctx: fakeCtx()});

describe('buildAll', () => {
  it('builds the pieces for every biome and richness without a bad number', () => {
    for (const biome of BIOMES) {
      for (const richness of [0, 0.5, 1]) {
        stats.bad = 0;
        const built = buildAll(make, biome, richness, 480, 300);
        expect(built.layers).toHaveLength(4);
        expect(built.layers.every((l) => l.canvas.width === PERIOD && l.canvas.height === 300)).toBe(true);
        expect(stats.bad, `${biome.id} ${richness}`).toBe(0);
      }
    }
  });
});

describe('World', () => {
  const look = {biome: BIOMES[0]!, richness: 0};

  it('eases its speed toward the target instead of jumping, and moves forward', () => {
    const w = new World(make, look);
    w.resize(960, 600);
    w.step(1 / 60, 1500, 0);
    expect(w.velocity).toBeGreaterThan(0);
    expect(w.velocity).toBeLessThan(1500 * 0.2);
    const before = w.offset;
    for (let i = 0; i < 120; i++) w.step(1 / 60, 1500, i * 16);
    expect(w.velocity).toBeGreaterThan(1300);
    expect(w.offset).toBeGreaterThan(before + 500);
  });

  it('slows back down smoothly when the target drops', () => {
    const w = new World(make, look);
    w.resize(960, 600);
    for (let i = 0; i < 120; i++) w.step(1 / 60, 1500, i * 16);
    w.step(1 / 60, 34, 2000);
    expect(w.velocity).toBeGreaterThan(1000);
    for (let i = 0; i < 200; i++) w.step(1 / 60, 34, 2000 + i * 16);
    expect(w.velocity).toBeLessThan(80);
  });

  it('hops once and lands, and ignores a second hop in the air', () => {
    const w = new World(make, look);
    w.resize(960, 600);
    w.jump(900);
    w.step(1 / 60, 34, 0);
    expect(w.hopHeight).toBeGreaterThan(0);
    const h = w.hopHeight;
    w.jump(2000);
    w.step(1 / 60, 34, 16);
    expect(w.hopHeight).toBeLessThan(h + 20);
    for (let i = 0; i < 200; i++) w.step(1 / 60, 34, 32 + i * 16);
    expect(w.hopHeight).toBe(0);
  });

  it('brings a new biome in over about 2.6 seconds, then finishes', () => {
    const w = new World(make, look);
    w.resize(960, 600);
    w.setLook({biome: BIOMES[2]!, richness: 0.3}, 1000);
    expect(w.transitioning).toBe(true);
    w.step(0.016, 34, 1900);
    expect(w.transitioning).toBe(true);
    expect(w.transitionProgress).toBeGreaterThan(0.3);
    w.step(0.016, 34, 2900);
    expect(w.transitioning).toBe(true);
    w.step(0.016, 34, 3700);
    expect(w.transitioning).toBe(false);
  });

  it('does not slide for the same biome, and draws without a bad number', () => {
    const w = new World(make, look);
    w.resize(960, 600);
    w.setLook({biome: BIOMES[0]!, richness: 0.5}, 0);
    expect(w.transitioning).toBe(false);
    stats.bad = 0;
    stats.draws = 0;
    for (let i = 0; i < 30; i++) {
      w.step(1 / 60, 800, i * 16);
      w.render(fakeCtx(), {thrust: 0.6, withTraveller: true});
    }
    expect(stats.draws).toBeGreaterThan(100);
    expect(stats.bad).toBe(0);
    expect(S).toBe(3);
  });

  it('draws a whole biome change and a whole launch for every biome without a bad number', () => {
    for (const [n, biome] of BIOMES.entries()) {
      const w = new World(make, {biome, richness: n / 8});
      w.resize(960, 600);
      w.setLook({biome: BIOMES[(n + 1) % BIOMES.length]!, richness: 1}, 0);
      stats.bad = 0;
      for (let ms = 0; ms <= 2700; ms += 50) {
        w.step(0.05, 34, ms);
        w.render(fakeCtx(), {thrust: 0, withTraveller: true});
      }
      expect(w.transitioning).toBe(false);
      for (const power of [0.1, 0.6, 1]) {
        w.launch({power, metres: power * 1000, markers: markersFor(900, power * 1000, 7000)}, 3000);
        for (let ms = 3000; w.launching && ms < 9000; ms += 16) {
          w.step(0.016, 34, ms);
          w.render(fakeCtx(), {thrust: 0, withTraveller: true});
        }
        expect(w.launching).toBe(false);
      }
      expect(stats.bad, biome.id).toBe(0);
    }
  });

  it('flies exactly the distance of its launch and further for a better answer', () => {
    const run = (power: number) => {
      const w = new World(make, look);
      w.resize(960, 600);
      w.launch({power}, 0);
      let top = 0;
      for (let ms = 0; w.launching; ms += 16) {
        w.step(0.016, 34, ms);
        top = Math.max(top, w.velocity);
      }
      return {travelled: w.offset, top, w};
    };
    const weak = run(0.1);
    const perfect = run(1);
    expect(perfect.travelled).toBeGreaterThan(weak.travelled * 8);
    expect(perfect.top).toBeGreaterThan(weak.top * 4);
    expect(perfect.travelled).toBeGreaterThanOrEqual(launchPixels(launchProfile(1)));
    expect(perfect.travelled).toBeLessThan(launchPixels(launchProfile(1)) + 40);
  });
});
