// Draws the sideways scenery on a small canvas: sky bands, four hill layers that scroll at different speeds
// (far layers slowly, near layers fast, which gives the depth) and a ground strip. Everything lands on whole pixels.

import type {Biome} from '../data/biomes';
import {CREATURE_H, drawCreature} from './creature';
import {terrainProfile} from './terrain';

export const SCENE_W = 160;
export const SCENE_H = 90;

const LAYER_BASE = [0.5, 0.6, 0.7, 0.8]; // where each layer's hills sit, as a share of the height
const LAYER_AMPLITUDE = [14, 12, 10, 8];
const LAYER_SPEED = [0.2, 0.4, 0.7, 1];
const GROUND = 8; // height of the ground strip
const SKY_BANDS = 7;

const profiles = new Map<string, number[]>();
function profile(biome: Biome, layer: number): number[] {
  const key = `${biome.id}:${layer}`;
  let p = profiles.get(key);
  if (!p) {
    const seed = [...key].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7);
    p = terrainProfile(seed, SCENE_W, 0, LAYER_AMPLITUDE[layer]!);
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

export function drawScene(
  ctx: CanvasRenderingContext2D,
  biome: Biome,
  offset: number,
  width = SCENE_W,
  height = SCENE_H,
  traveller?: Traveller,
): void {
  ctx.imageSmoothingEnabled = false;

  // Sky in hard bands, from the top colour to the bottom colour.
  const bandH = Math.ceil(height / SKY_BANDS);
  for (let b = 0; b < SKY_BANDS; b++) {
    ctx.fillStyle = mix(biome.sky[0], biome.sky[1], b / (SKY_BANDS - 1));
    ctx.fillRect(0, b * bandH, width, bandH);
  }

  // A small sun, fixed in the sky.
  ctx.fillStyle = biome.accent;
  ctx.fillRect(Math.round(width * 0.72), 10, 8, 8);
  ctx.fillRect(Math.round(width * 0.72) + 2, 8, 4, 12);
  ctx.fillRect(Math.round(width * 0.72) - 2, 12, 12, 4);

  // Hills, far to near.
  for (let layer = 0; layer < 4; layer++) {
    const p = profile(biome, layer);
    const shift = Math.floor(offset * LAYER_SPEED[layer]!);
    const baseY = Math.round(height * LAYER_BASE[layer]!);
    ctx.fillStyle = biome.layers[layer]!;
    for (let x = 0; x < width; x++) {
      const top = baseY + p[(x + shift) % p.length]!;
      ctx.fillRect(x, top, 1, height - top);
    }
  }

  // Ground strip with a few accent dots that pass at full speed.
  ctx.fillStyle = biome.ground;
  ctx.fillRect(0, height - GROUND, width, GROUND);
  ctx.fillStyle = biome.accent;
  const shift = Math.floor(offset);
  for (let x = 0; x < width; x++) {
    if ((x + shift) % 17 === 0) ctx.fillRect(x, height - GROUND + 2, 2, 2);
    if ((x + shift) % 29 === 0) ctx.fillRect(x, height - GROUND + 5, 1, 1);
  }

  // The traveller stands on the ground strip, a little in from the left.
  if (traveller) {
    const bob = traveller.thrust > 0.2 ? Math.round(Math.sin(traveller.tick / 2)) : 0;
    drawCreature(ctx, Math.round(width * 0.24), height - GROUND - CREATURE_H + 2 + bob, traveller.thrust, traveller.tick);
  }
}
