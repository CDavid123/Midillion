import {describe, expect, it} from 'vitest';
import {launchPixels, launchProfile} from './launch';
import {launchCovered, launchShape, layerProgress} from './physics';

describe('launchProfile', () => {
  it('grows in every way with the power', () => {
    let last = launchProfile(0);
    for (let p = 0.05; p <= 1.001; p += 0.05) {
      const now = launchProfile(p);
      for (const key of ['speed', 'ms', 'lunge', 'lift', 'shake', 'lines', 'trail'] as const) expect(now[key], key).toBeGreaterThanOrEqual(last[key]);
      last = now;
    }
  });
  it('makes a perfect answer several times faster and further than a poor one', () => {
    expect(launchProfile(1).speed).toBeGreaterThanOrEqual(launchProfile(0.1).speed * 4);
    expect(launchPixels(launchProfile(1))).toBeGreaterThan(launchPixels(launchProfile(0.3)) * 4);
  });
  it('sputters when weak, shakes and lifts from the middle band, booms only at dead centre', () => {
    expect(launchProfile(0.1).isSputter).toBe(true);
    expect(launchProfile(0.6)).toMatchObject({isSputter: false, shake: 0, lift: 0, isBoom: false});
    expect(launchProfile(0.85).shake).toBeGreaterThan(0);
    expect(launchProfile(0.85).lift).toBeGreaterThan(0);
    expect(launchProfile(0.96).isBoom).toBe(false);
    expect(launchProfile(0.97).isBoom).toBe(true);
  });
});

describe('launchShape and launchCovered', () => {
  it('starts and ends at rest and peaks at full speed', () => {
    expect(launchShape(0)).toBe(0);
    expect(launchShape(1)).toBe(0);
    let peak = 0;
    for (let t = 0; t <= 1; t += 0.01) peak = Math.max(peak, launchShape(t));
    expect(peak).toBeGreaterThan(0.99);
  });
  it('covers the distance smoothly from 0 to 1, matching the speed curve', () => {
    expect(launchCovered(0)).toBe(0);
    expect(launchCovered(1)).toBeCloseTo(1, 6);
    let sum = 0;
    let last = 0;
    for (let i = 1; i <= 1000; i++) {
      const c = launchCovered(i / 1000);
      expect(c).toBeGreaterThanOrEqual(last);
      last = c;
      sum += launchShape((i - 0.5) / 1000) / 1000;
      if (i % 250 === 0) expect(c).toBeCloseTo(sum / 0.5, 3);
    }
  });
});

describe('layerProgress', () => {
  it('goes from 0 to 1, never backwards, and far layers lead near ones', () => {
    for (let layer = 0; layer < 7; layer++) {
      expect(layerProgress(0, layer, 7)).toBe(0);
      expect(layerProgress(1, layer, 7)).toBe(1);
      let last = 0;
      for (let p = 0; p <= 1; p += 0.02) {
        const v = layerProgress(p, layer, 7);
        expect(v).toBeGreaterThanOrEqual(last);
        if (layer > 0) expect(v).toBeLessThanOrEqual(layerProgress(p, layer - 1, 7));
        last = v;
      }
    }
    expect(layerProgress(0.3, 0, 7)).toBeGreaterThan(0.5);
    expect(layerProgress(0.3, 6, 7)).toBe(0);
  });
});
