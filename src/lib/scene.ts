// Draws the sideways scenery on a canvas that fills the screen: sky bands, drifting clouds, four hill layers that
// scroll at different speeds (far layers slowly, near layers fast, which gives the depth) and a ground strip with the
// traveller on it. Everything lands on whole pixels of a small drawing that is scaled up crisp.

import type {Biome} from '../data/biomes';
import {CREATURE_H, drawCreature} from './creature';
import {terrainProfile} from './terrain';

const BASE_H = 90; // the height the hill amplitudes below were designed for
const LAYER_BASE = [0.46, 0.55, 0.64, 0.73]; // where each layer's hills sit, as a share of the height
const LAYER_AMPLITUDE = [14, 12, 10, 8];
const LAYER_SPEED = [0.2, 0.4, 0.7, 1];
const SKY_BANDS = 8;
const PROFILE_LENGTH = 160;

const profiles = new Map<string, number[]>();
function profile(biome: Biome, layer: number): number[] {
  const key = `${biome.id}:${layer}`;
  let p = profiles.get(key);
  if (!p) {
    const seed = [...key].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7);
    p = terrainProfile(seed, PROFILE_LENGTH, 0, LAYER_AMPLITUDE[layer]!);
    profiles.set(key, p);
  }
  return p;
}

function mix(a: string, b: string, t: number): string {
  const n = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

export type Traveller = {thrust: number; tick: number};

// A few flat clouds drifting slowly at the top.
function drawClouds(ctx: CanvasRenderingContext2D, offset: number, width: number, height: number, unit: number): void {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  const span = width + 60 * unit;
  for (let k = 0; k < 4; k++) {
    const x = Math.round((((k * 97 * unit - offset * 0.08) % span) + span) % span) - 30 * unit;
    const y = Math.round(height * (0.08 + (k % 3) * 0.07));
    ctx.fillRect(x, y, 14 * unit, 2 * unit);
    ctx.fillRect(x + 3 * unit, y - 2 * unit, 8 * unit, 2 * unit);
    ctx.fillRect(x + 6 * unit, y + 2 * unit, 12 * unit, unit);
  }
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  biome: Biome,
  offset: number,
  width: number,
  height: number,
  traveller?: Traveller,
): void {
  ctx.imageSmoothingEnabled = false;
  const unit = Math.max(1, Math.round(height / BASE_H)); // whole-pixel scale of the little details
  const ground = Math.max(8, Math.round(height * 0.14));
  const slope = Math.max(1, height / BASE_H);

  // Sky in hard bands, from the top colour to the bottom colour.
  const bandH = Math.ceil(height / SKY_BANDS);
  for (let b = 0; b < SKY_BANDS; b++) {
    ctx.fillStyle = mix(biome.sky[0], biome.sky[1], b / (SKY_BANDS - 1));
    ctx.fillRect(0, b * bandH, width, bandH);
  }

  // A sun, fixed in the sky, and clouds.
  const sunX = Math.round(width * 0.78);
  const sunY = Math.round(height * 0.12);
  ctx.fillStyle = '#fff1b8';
  ctx.fillRect(sunX, sunY, 8 * unit, 8 * unit);
  ctx.fillRect(sunX + 2 * unit, sunY - 2 * unit, 4 * unit, 12 * unit);
  ctx.fillRect(sunX - 2 * unit, sunY + 2 * unit, 12 * unit, 4 * unit);
  drawClouds(ctx, offset, width, height, unit);

  // Hills, far to near.
  for (let layer = 0; layer < 4; layer++) {
    const p = profile(biome, layer);
    const shift = Math.floor(offset * LAYER_SPEED[layer]!);
    const baseY = Math.round(height * LAYER_BASE[layer]!);
    ctx.fillStyle = biome.layers[layer]!;
    for (let x = 0; x < width; x++) {
      const top = baseY + Math.round(p[(x + shift) % p.length]! * slope);
      ctx.fillRect(x, top, 1, height - top);
    }
  }

  // Ground strip with a few accent dots that pass at full speed.
  const groundTop = height - ground;
  ctx.fillStyle = biome.ground;
  ctx.fillRect(0, groundTop, width, ground);
  ctx.fillStyle = biome.accent;
  const shift = Math.floor(offset);
  for (let x = 0; x < width; x++) {
    if ((x + shift) % 17 === 0) ctx.fillRect(x, groundTop + 2 * unit, 2 * unit, 2 * unit);
    if ((x + shift) % 29 === 0) ctx.fillRect(x, groundTop + Math.round(ground * 0.6), unit, unit);
  }

  // The traveller stands on the ground, a little in from the left.
  if (traveller) {
    const bob = traveller.thrust > 0.2 ? Math.round(Math.sin(traveller.tick / 2)) * unit : 0;
    drawCreature(ctx, Math.round(width * 0.2), groundTop - CREATURE_H * unit + 2 * unit + bob, traveller.thrust, traveller.tick, unit);
  }
}
