// Draws the sideways world on a canvas that fills the screen, from back to front: sky bands, sun and its glow,
// birds, shaded clouds, light rays, four hill layers (with scenery standing on them) that scroll at different
// speeds, a textured ground with a path, the traveller, foreground grass and drifting weather. Everything lands on
// whole pixels of a drawing that is scaled up crisp.

import type {Biome} from '../data/biomes';
import {drawCreature, CREATURE_H} from './creature';
import {drawParticles} from './particles';
import {drawProp} from './props';
import type {PropColors} from './props';
import {terrainProfile} from './terrain';

const DESIGN_H = 150; // the height the details below were designed for
const LAYER_BASE = [0.46, 0.55, 0.64, 0.73]; // where each layer's hills sit, as a share of the height
const LAYER_AMPLITUDE = [14, 12, 10, 8];
const LAYER_SPEED = [0.2, 0.4, 0.7, 1];
const LAYER_HAZE = [0.45, 0.3, 0.12, 0]; // far hills fade toward the sky colour
const SKY_BANDS = 12;
const PROFILE_LENGTH = 480;
const PROP_COUNT = [0, 18, 13, 9]; // how many props stand on each layer, per profile length
const PROP_SCALE = [0, 0.7, 1, 1.35]; // how big they are, relative to the unit

const profiles = new Map<string, number[]>();
function profile(biome: Biome, layer: number): number[] {
  const key = `${biome.id}:${layer}`;
  let p = profiles.get(key);
  if (!p) {
    p = terrainProfile(seedOf(key), PROFILE_LENGTH, 0, LAYER_AMPLITUDE[layer]!);
    profiles.set(key, p);
  }
  return p;
}

const seedOf = (text: string): number => [...text].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7);
const hash = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const wrap = (v: number, m: number): number => ((v % m) + m) % m;

const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = rgb(a);
  const [br, bg, bb] = rgb(b);
  return `rgb(${Math.round(ar + (br - ar) * t)} ${Math.round(ag + (bg - ag) * t)} ${Math.round(ab + (bb - ab) * t)})`;
}

function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

export type Traveller = {thrust: number; tick: number; speed: number};

function drawSky(ctx: CanvasRenderingContext2D, biome: Biome, w: number, h: number, u: number, offset: number, tick: number, richness: number): void {
  const bandH = Math.ceil(h / SKY_BANDS);
  for (let b = 0; b < SKY_BANDS; b++) {
    ctx.fillStyle = mix(biome.sky[0], biome.sky[1], b / (SKY_BANDS - 1));
    ctx.fillRect(0, b * bandH, w, bandH);
  }

  // The sun with two soft rings of glow.
  const sx = Math.round(w * 0.78);
  const sy = Math.round(h * 0.16);
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#fff6c9';
  disc(ctx, sx, sy, 17 * u);
  ctx.globalAlpha = 0.16;
  disc(ctx, sx, sy, 12 * u);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff1b8';
  disc(ctx, sx, sy, 7 * u);
  ctx.fillStyle = '#ffffff';
  disc(ctx, sx - u, sy - u, 3 * u);

  // Shaded clouds drifting slowly.
  const span = w + 90 * u;
  for (let k = 0; k < 2 + Math.round(3 * richness); k++) {
    const x = Math.round(wrap(k * 131 * u - offset * 0.06, span)) - 45 * u;
    const y = Math.round(h * (0.07 + (k % 3) * 0.075));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.fillRect(x, y, 22 * u, 3 * u);
    ctx.fillRect(x + 4 * u, y - 3 * u, 11 * u, 3 * u);
    ctx.fillRect(x + 9 * u, y - 5 * u, 6 * u, 2 * u);
    ctx.fillStyle = 'rgba(150, 165, 190, 0.45)';
    ctx.fillRect(x + 2 * u, y + 3 * u, 20 * u, u);
  }

  // Birds crossing the sky, flapping.
  ctx.fillStyle = 'rgba(42, 42, 58, 0.7)';
  for (let i = 0; i < 1 + Math.round(3 * richness); i++) {
    const bx = Math.round(wrap(w * (0.15 + i * 0.27) - offset * (0.16 + i * 0.03), w + 40 * u)) - 20 * u;
    const by = Math.round(h * (0.15 + i * 0.045) + Math.sin(tick * 0.03 + i * 2) * 3 * u);
    const up = Math.floor(tick / 8 + i) % 2 === 0;
    ctx.fillRect(bx, by + (up ? 0 : u), 2 * u, u);
    ctx.fillRect(bx + 2 * u, by + (up ? u : 0), 2 * u, u);
    ctx.fillRect(bx + 4 * u, by + (up ? 0 : u), 2 * u, u);
  }

  // Light rays falling through the scene in biomes with trees or mist.
  if (biome.rays && richness >= 0.5) {
    for (let r = 0; r < 3; r++) {
      const x0 = w * (0.2 + 0.27 * r) - wrap(offset * 0.04, 40 * u);
      ctx.fillStyle = 'rgba(255, 250, 220, 0.07)';
      for (let y = 0; y < h * 0.8; y += 2 * u) ctx.fillRect(Math.round(x0 + y * 0.38), y, Math.round((8 + r * 3) * u), 2 * u);
    }
  }
}

function propColors(biome: Biome, layer: number): PropColors {
  const hill = biome.layers[layer]!;
  return {
    dark: biome.flora[0],
    light: biome.flora[1],
    trunk: '#4a3626',
    rock: mix(hill, '#3a3a4a', 0.45),
    snow: biome.snow,
  };
}

function drawHills(ctx: CanvasRenderingContext2D, biome: Biome, offset: number, w: number, h: number, u: number, richness: number): void {
  const slope = Math.max(0.5, h / DESIGN_H) * (0.55 + 0.45 * richness);
  for (let layer = 0; layer < 4; layer++) {
    const p = profile(biome, layer);
    const shift = Math.floor(offset * LAYER_SPEED[layer]!);
    const baseY = Math.round(h * LAYER_BASE[layer]!);
    const body = mix(biome.layers[layer]!, biome.sky[1], LAYER_HAZE[layer]!);
    const edge = mix(biome.layers[layer]!, '#ffffff', 0.22 - LAYER_HAZE[layer]! * 0.2);
    const shade = mix(biome.layers[layer]!, '#000000', 0.12);
    const topAt = (worldCol: number) => baseY + Math.round(p[wrap(worldCol, p.length)]! * slope);

    for (let x = 0; x < w; x++) {
      const top = topAt(x + shift);
      ctx.fillStyle = body;
      ctx.fillRect(x, top, 1, h - top);
      // A light edge on the ridge, and a darker band under it for depth.
      ctx.fillStyle = edge;
      ctx.fillRect(x, top, 1, u);
      ctx.fillStyle = shade;
      ctx.fillRect(x, top + 3 * u, 1, 2 * u);
    }

    // Scenery standing on this layer's ridge.
    const count = PROP_COUNT[layer]! > 0 ? Math.max(1, Math.round(PROP_COUNT[layer]! * (0.2 + 0.8 * richness))) : 0;
    if (count > 0) {
      const colors = propColors(biome, layer);
      const k = Math.max(1, Math.round(u * PROP_SCALE[layer]!));
      const copies = Math.ceil(w / p.length) + 2;
      for (let n = 0; n < count; n++) {
        const worldCol = Math.floor(((n + 0.2 + hash(n + layer * 17, 7) * 0.6) / count) * p.length);
        const kind = biome.props[(n + layer) % biome.props.length]!;
        for (let c = -1; c < copies; c++) {
          const sx = worldCol - shift + c * p.length;
          if (sx < -30 * k || sx > w + 30 * k) continue;
          drawProp(ctx, kind, sx, topAt(worldCol) + 2 * u, k, colors);
        }
      }
    }
  }
}

function drawGround(ctx: CanvasRenderingContext2D, biome: Biome, offset: number, w: number, h: number, u: number, ground: number): number {
  const top = h - ground;
  ctx.fillStyle = biome.ground;
  ctx.fillRect(0, top, w, ground);
  ctx.fillStyle = mix(biome.ground, '#ffffff', 0.2);
  ctx.fillRect(0, top, w, 2 * u);
  ctx.fillStyle = mix(biome.ground, '#000000', 0.18);
  ctx.fillRect(0, top + 2 * u, w, u);

  const shift = Math.floor(offset);
  for (let x = 0; x < w; x++) {
    const wc = x + shift;
    // Pebbles and tufts of the accent colour.
    if (wc % 17 === 0) {
      ctx.fillStyle = biome.accent;
      ctx.fillRect(x, top + 4 * u, 2 * u, 2 * u);
    }
    if (wc % 29 === 0) {
      ctx.fillStyle = mix(biome.ground, '#ffffff', 0.3);
      ctx.fillRect(x, top + Math.round(ground * 0.7), 2 * u, u);
    }
    if (wc % 43 === 0) {
      ctx.fillStyle = mix(biome.ground, '#000000', 0.25);
      ctx.fillRect(x, top + Math.round(ground * 0.45), 3 * u, u);
    }
  }
  // A dashed path along the ground.
  ctx.fillStyle = mix(biome.ground, '#ffffff', 0.14);
  for (let x = -24 * u; x < w; x += 24 * u) {
    ctx.fillRect(x - (shift % (24 * u)), top + Math.round(ground * 0.55), 10 * u, u);
  }
  return top;
}

// Dark blades of grass along the very bottom, passing faster than anything else.
function drawBlades(ctx: CanvasRenderingContext2D, biome: Biome, offset: number, w: number, h: number, u: number): void {
  const shift = Math.floor(offset * 1.6);
  const dark = mix(biome.ground, '#000000', 0.5);
  const lit = mix(biome.ground, '#000000', 0.3);
  for (let x = 0; x < w; x += 2) {
    const wc = x + shift;
    const r = hash(wc, 3);
    if (r < 0.62) continue;
    const bh = Math.round((2 + r * 5) * u);
    ctx.fillStyle = dark;
    ctx.fillRect(x, h - bh, u, bh);
    ctx.fillStyle = lit;
    ctx.fillRect(x, h - bh, u, u);
  }
}

// Everything behind the traveller: sky, hills with scenery, ground. Returns where the ground starts.
export function drawBack(ctx: CanvasRenderingContext2D, biome: Biome, richness: number, offset: number, w: number, h: number, tick: number): number {
  ctx.imageSmoothingEnabled = false;
  const u = Math.max(1, Math.round(h / DESIGN_H));
  const ground = Math.max(10, Math.round(h * 0.15));
  drawSky(ctx, biome, w, h, u, offset, tick, richness);
  drawHills(ctx, biome, offset, w, h, u, richness);
  return drawGround(ctx, biome, offset, w, h, u, ground);
}

// Everything in front of the traveller: foreground grass and the weather.
export function drawFront(ctx: CanvasRenderingContext2D, biome: Biome, richness: number, offset: number, w: number, h: number, tick: number): void {
  const u = Math.max(1, Math.round(h / DESIGN_H));
  drawBlades(ctx, biome, offset, w, h, u);
  drawParticles(ctx, biome.particles, biome.accent, offset, tick, w, h, u, richness);
}

export function groundTopFor(h: number): number {
  return h - Math.max(10, Math.round(h * 0.15));
}

export function drawTravellerOn(ctx: CanvasRenderingContext2D, w: number, h: number, traveller: Traveller): void {
  const s = Math.max(1, Math.round(h / DESIGN_H));
  drawCreature(ctx, Math.round(w * 0.2), groundTopFor(h) - (CREATURE_H - 3) * s, traveller.thrust, traveller.tick, s, traveller.speed);
}

// The whole picture in one go (used by tests and when nothing is changing): back, traveller, front.
export function drawScene(
  ctx: CanvasRenderingContext2D,
  biome: Biome,
  offset: number,
  w: number,
  h: number,
  traveller?: Traveller,
  richness = 1,
): void {
  const tick = traveller?.tick ?? Math.floor(offset);
  drawBack(ctx, biome, richness, offset, w, h, tick);
  if (traveller) drawTravellerOn(ctx, w, h, traveller);
  drawFront(ctx, biome, richness, offset, w, h, tick);
}
