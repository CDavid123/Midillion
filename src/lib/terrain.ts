// Hill outlines for the scrolling scene. A profile is one height offset per column, smooth (neighbouring columns
// differ by at most 2) and wrapping (the last column joins the first), so it can be scrolled for ever.

import {mulberry32} from './rng';

const DEFAULT_STEP = 12; // columns between random control points
const MAX_STEP = 2; // largest allowed height change between neighbouring columns

export function terrainProfile(seed: number, length: number, base: number, amplitude: number, step = DEFAULT_STEP): number[] {
  const random = mulberry32(seed);
  const points = Math.max(2, Math.ceil(length / step));
  const control = Array.from({length: points}, () => (random() * 2 - 1) * amplitude);

  // Smooth interpolation between control points, wrapping round so the ends meet.
  const heights = Array.from({length}, (_, x) => {
    const position = x / step;
    const i = Math.floor(position);
    const t = position - i;
    const a = control[i % points]!;
    const b = control[(i + 1) % points]!;
    const eased = (1 - Math.cos(t * Math.PI)) / 2;
    return Math.round(base + a + (b - a) * eased);
  });

  // Limit the slope, sweeping forward and back (and round the join) until nothing changes.
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  for (let round = 0; round < 60; round++) {
    let changed = false;
    for (let x = 0; x < length; x++) {
      const prev = heights[(x - 1 + length) % length]!;
      const next = clamp(heights[x]!, prev - MAX_STEP, prev + MAX_STEP);
      if (next !== heights[x]) {
        heights[x] = next;
        changed = true;
      }
    }
    for (let x = length - 1; x >= 0; x--) {
      const nextCol = heights[(x + 1) % length]!;
      const next = clamp(heights[x]!, nextCol - MAX_STEP, nextCol + MAX_STEP);
      if (next !== heights[x]) {
        heights[x] = next;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return heights;
}
