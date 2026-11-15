// Builds the pieces of the world once, as small pictures, so each frame only has to slide them along: the sky, four
// hill layers (with scenery standing on them), a ground tile, a tile of grass blades and a few clouds. Everything is
// drawn at "drawing" resolution (small); the world scales it up by whole numbers so the pixels stay crisp.

import type {Biome} from '../data/biomes';
import {drawProp} from './props';
import type {PropColors} from './props';
import {terrainProfile} from './terrain';

export type Surface = {canvas: CanvasImageSource & {width: number; height: number}; ctx: CanvasRenderingContext2D};
export type MakeSurface = (w: number, h: number) => Surface;

export const domSurface: MakeSurface = (w, h) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return {canvas, ctx};
};

export const PERIOD = 480; // width of a hill layer before it repeats, in drawing pixels
export const TILE = 160; // width of the ground and grass tiles
const LAYER_BASE = [0.5, 0.58, 0.66, 0.74]; // where each layer's ridge sits, as a share of the height
const LAYER_AMPLITUDE = [11, 10, 8, 7];
const LAYER_STEP = [72, 58, 46, 38]; // distance between hill peaks: far hills are broader
const LAYER_HAZE = [0.5, 0.32, 0.14, 0]; // far hills fade toward the sky colour
const PROP_COUNT = [0, 16, 12, 8];
const PROP_SCALE = [0, 0.7, 1, 1.35];

export const unitFor = (hl: number): number => Math.max(1, Math.round(hl / 150));
export const groundHeight = (hl: number): number => Math.max(10, Math.round(hl * 0.15));

const seedOf = (text: string): number => [...text].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7);
export const hash = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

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

const profiles = new Map<string, number[]>();
function profile(biome: Biome, layer: number): number[] {
  const key = `${biome.id}:${layer}`;
  let p = profiles.get(key);
  if (!p) {
    p = terrainProfile(seedOf(key), PERIOD, 0, LAYER_AMPLITUDE[layer]!, LAYER_STEP[layer]!);
    profiles.set(key, p);
  }
  return p;
}

// The sky: bands that melt into each other through a row of checker pixels, the biome's own sun with its glow, and
// light rays in biomes that have them. Fixed, never scrolls.
export function buildSky(make: MakeSurface, biome: Biome, wl: number, hl: number, richness: number): Surface {
  const s = make(wl, hl);
  const u = unitFor(hl);
  const bands = 24;
  const bandH = Math.ceil(hl / bands);
  for (let b = 0; b < bands; b++) {
    s.ctx.fillStyle = mix(biome.sky[0], biome.sky[1], b / (bands - 1));
    s.ctx.fillRect(0, b * bandH, wl, bandH);
    if (b > 0) for (let x = (b % 2) * u; x < wl; x += 2 * u) s.ctx.fillRect(x, b * bandH - u, u, u);
  }
  const sx = Math.round(wl * 0.78);
  const sy = Math.round(hl * biome.sun.y);
  const r = biome.sun.r * u;
  s.ctx.fillStyle = biome.sun.color;
  s.ctx.globalAlpha = 0.08;
  disc(s.ctx, sx, sy, Math.round(r * 2.9));
  s.ctx.globalAlpha = 0.13;
  disc(s.ctx, sx, sy, r * 2);
  s.ctx.globalAlpha = 1;
  disc(s.ctx, sx, sy, r);
  s.ctx.fillStyle = mix(biome.sun.color, '#ffffff', 0.7);
  disc(s.ctx, sx - u, sy - u, Math.max(1, Math.round(r * 0.45)));
  if (biome.rays && richness >= 0.5) {
    s.ctx.fillStyle = 'rgba(255, 250, 220, 0.07)';
    for (let k = 0; k < 4; k++) {
      const x0 = wl * (0.1 + 0.26 * k);
      for (let y = 0; y < hl * 0.8; y += 2 * u) s.ctx.fillRect(Math.round(x0 + y * 0.38), y, Math.round((8 + k * 3) * u), 2 * u);
    }
  }
  return s;
}

// The far skyline behind the hills: PERIOD wide, hazy, shaped by the biome (peaks, dunes, a smoking cone and so on).
export function buildBackdrop(make: MakeSurface, biome: Biome, hl: number): Surface {
  const s = make(PERIOD, hl);
  const ctx = s.ctx;
  const u = unitFor(hl);
  const k = Math.max(0.6, hl / 150);
  const shape: Record<Biome['backdrop'], [number, number]> = {hills: [9, 96], peaks: [30, 44], dunes: [8, 80], cone: [7, 90], mesas: [16, 60], canopy: [6, 18]};
  const [amplitude, step] = shape[biome.backdrop];
  const p = terrainProfile(seedOf(`${biome.id}:far`), PERIOD, 0, amplitude, step);
  const baseY = Math.round(hl * 0.45);
  const body = mix(biome.layers[0], biome.sky[1], 0.62);
  const lit = mix(body, '#ffffff', 0.35);
  const heightAt = (x: number): number => {
    let v = p[x]!;
    if (biome.backdrop === 'mesas') v = Math.round(v / 8) * 8;
    if (biome.backdrop === 'cone') v -= Math.max(0, 34 - Math.abs(x - PERIOD * 0.42) * 0.62);
    return baseY + Math.round(v * k);
  };
  for (let x = 0; x < PERIOD; x++) {
    const top = heightAt(x);
    ctx.fillStyle = body;
    ctx.fillRect(x, top, 1, hl - top);
    // Snow on high peaks, a pale rim elsewhere.
    const cap = biome.backdrop === 'peaks' && p[x]! < -amplitude * 0.45 ? 4 * u : u;
    ctx.fillStyle = lit;
    ctx.fillRect(x, top, 1, cap);
  }
  if (biome.backdrop === 'cone') {
    const cx = Math.round(PERIOD * 0.42);
    const top = heightAt(cx);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(cx - 3 * u, top, 6 * u, 2 * u);
    ctx.fillStyle = 'rgba(70, 50, 60, 0.35)';
    for (let i = 0; i < 6; i++) disc(ctx, cx + i * 3 * u, top - (4 + i * 5) * u, (3 + i) * u);
  }
  return s;
}

function propColors(biome: Biome, layer: number): PropColors {
  return {dark: biome.flora[0], light: biome.flora[1], trunk: '#4a3626', rock: mix(biome.layers[layer]!, '#3a3a4a', 0.45), accent: biome.accent, snow: biome.snow};
}

/** The height of a hill layer's ridge at a column, in drawing pixels from the top. */
export function ridgeY(biome: Biome, layer: number, col: number, hl: number, richness: number): number {
  const slope = Math.max(0.6, hl / 150) * (0.5 + 0.5 * richness);
  return Math.round(hl * LAYER_BASE[layer]!) + Math.round(profile(biome, layer)[((Math.round(col) % PERIOD) + PERIOD) % PERIOD]! * slope);
}

// One hill layer: PERIOD wide, rolling hills with a light ridge, depth shading and scenery. It tiles seamlessly.
export function buildLayer(make: MakeSurface, biome: Biome, layer: number, richness: number, hl: number): Surface {
  const s = make(PERIOD, hl);
  const ctx = s.ctx;
  const u = unitFor(hl);
  const baseY = Math.round(hl * LAYER_BASE[layer]!);
  const body = mix(biome.layers[layer]!, biome.sky[1], LAYER_HAZE[layer]!);
  const edge = mix(biome.layers[layer]!, '#ffffff', 0.24 - LAYER_HAZE[layer]! * 0.2);
  const topAt = (col: number) => ridgeY(biome, layer, col, hl, richness);

  for (let x = 0; x < PERIOD; x++) {
    const top = topAt(x);
    ctx.fillStyle = body;
    ctx.fillRect(x, top, 1, hl - top);
    ctx.fillStyle = edge;
    ctx.fillRect(x, top, 1, u);
  }
  // Soft depth: the hill darkens toward the bottom.
  ctx.globalCompositeOperation = 'source-atop';
  const grad = ctx.createLinearGradient(0, baseY - 12 * u, 0, hl);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PERIOD, hl);
  ctx.globalCompositeOperation = 'source-over';

  const count = PROP_COUNT[layer]! > 0 ? Math.max(1, Math.round(PROP_COUNT[layer]! * (0.2 + 0.8 * richness))) : 0;
  if (count > 0) {
    const colors = propColors(biome, layer);
    const k = Math.max(1, Math.round(u * PROP_SCALE[layer]!));
    for (let n = 0; n < count; n++) {
      const col = Math.floor(((n + 0.2 + hash(n + layer * 17, 7) * 0.6) / count) * PERIOD);
      const kind = biome.props[(n + layer) % biome.props.length]!;
      for (const copy of [-PERIOD, 0, PERIOD]) drawProp(ctx, kind, col + copy, topAt(col) + 2 * u, k, colors);
    }
  }
  // The biome's landmark stands once on the second nearest hills.
  if (layer === 2) {
    const col = Math.round(PERIOD * 0.62);
    drawProp(ctx, biome.landmark, col, topAt(col) + 2 * u, Math.max(1, Math.round(u * 1.7)), propColors(biome, layer));
  }
  return s;
}

// What lies on the ground in this biome: flowers, pebbles, glowing cracks, puddles, snow drifts or roots.
function groundDetail(ctx: CanvasRenderingContext2D, biome: Biome, gh: number, u: number): void {
  const R = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  };
  const dark = mix(biome.ground, '#000000', 0.35);
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(hash(i, 31) * (TILE - 14 * u));
    const y = Math.floor((0.22 + hash(i, 33) * 0.6) * gh);
    switch (biome.groundDetail) {
      case 'flowers':
        R(x, y, u, 2 * u, mix(biome.ground, '#000000', 0.25));
        R(x - u, y - u, 3 * u, u, i % 2 ? '#ffffff' : biome.accent);
        R(x, y - 2 * u, u, u, i % 2 ? '#ffffff' : biome.accent);
        break;
      case 'pebbles':
        R(x, y, 3 * u, 2 * u, mix(biome.ground, '#b0a898', 0.6));
        R(x, y, 3 * u, u, mix(biome.ground, '#ffffff', 0.5));
        break;
      case 'lava':
        for (let j = 0; j < 5; j++) {
          R(x + j * 2 * u, y + (j % 2) * u, 2 * u, u, '#ff7a2a');
          if (j % 2 === 0) R(x + j * 2 * u, y, u, u, '#ffd166');
        }
        break;
      case 'puddles':
        R(x, y, 10 * u, 2 * u, '#5f8f98');
        R(x + u, y - u, 8 * u, u, '#5f8f98');
        R(x + 2 * u, y, 4 * u, u, '#a9d2d6');
        break;
      case 'drifts':
        R(x, y, 12 * u, 2 * u, '#ffffff');
        R(x + 2 * u, y - u, 7 * u, u, '#ffffff');
        R(x, y + 2 * u, 12 * u, u, '#c3d9e8');
        break;
      case 'cracks':
        for (let j = 0; j < 4; j++) R(x + j * 2 * u, y + (j % 2) * u, 2 * u, u, dark);
        R(x + 4 * u, y + 2 * u, u, 2 * u, dark);
        break;
      case 'roots':
        for (let j = 0; j < 5; j++) R(x + j * 2 * u, y + Math.round(Math.sin(j * 1.3) * u), 2 * u, u, '#4a3626');
        break;
    }
  }
}

export function buildGround(make: MakeSurface, biome: Biome, hl: number): Surface {
  const gh = groundHeight(hl);
  const s = make(TILE, gh);
  const ctx = s.ctx;
  const u = unitFor(hl);
  ctx.fillStyle = biome.ground;
  ctx.fillRect(0, 0, TILE, gh);
  ctx.fillStyle = mix(biome.ground, '#ffffff', 0.2);
  ctx.fillRect(0, 0, TILE, 2 * u);
  ctx.fillStyle = mix(biome.ground, '#000000', 0.18);
  ctx.fillRect(0, 2 * u, TILE, u);
  for (let i = 0; i < 12; i++) {
    const x = Math.floor(hash(i, 11) * (TILE - 4 * u));
    const y = Math.floor((0.25 + hash(i, 13) * 0.65) * gh);
    ctx.fillStyle = i % 3 === 0 ? biome.accent : i % 3 === 1 ? mix(biome.ground, '#ffffff', 0.3) : mix(biome.ground, '#000000', 0.25);
    ctx.fillRect(x, y, (i % 3 === 0 ? 2 : 3) * u, i % 3 === 0 ? 2 * u : u);
  }
  ctx.fillStyle = mix(biome.ground, '#ffffff', 0.14);
  for (let x = 0; x < TILE; x += 80) ctx.fillRect(x + 10, Math.round(gh * 0.55), 40, u);
  groundDetail(ctx, biome, gh, u);
  return s;
}

/** A tile of grass blades. `lean` tips their heads one drawing pixel over, for the second frame of a sway. */
export function buildBlades(make: MakeSurface, biome: Biome, hl: number, lean = 0): Surface {
  const u = unitFor(hl);
  const h = 8 * u;
  const s = make(TILE, h);
  const dark = mix(biome.ground, '#000000', 0.5);
  const lit = mix(biome.ground, '#000000', 0.3);
  for (let x = 0; x < TILE; x += 2) {
    const r = hash(x, 3);
    if (r < 0.6) continue;
    const bh = Math.round((2 + r * 5) * u);
    s.ctx.fillStyle = dark;
    s.ctx.fillRect(x, h - bh, u, bh);
    s.ctx.fillStyle = lit;
    s.ctx.fillRect(x + (r > 0.8 ? lean : 0), h - bh, u, u);
  }
  return s;
}

// A few cloud shapes, two-tone, drawn once.
export function buildClouds(make: MakeSurface, hl: number): Surface[] {
  const u = unitFor(hl);
  return [0, 1, 2].map((variant) => {
    const w = (22 + variant * 6) * u;
    const s = make(w, 10 * u);
    s.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    s.ctx.fillRect(0, 5 * u, w - 2 * u, 3 * u);
    s.ctx.fillRect(4 * u, 2 * u, Math.round(w * 0.5), 3 * u);
    s.ctx.fillRect(Math.round(w * 0.3), 0, Math.round(w * 0.28), 2 * u);
    s.ctx.fillStyle = 'rgba(150, 165, 190, 0.45)';
    s.ctx.fillRect(2 * u, 8 * u, w - 6 * u, u);
    return s;
  });
}

// Big dark shapes that pass close to the camera, in front of everything: the biome's own scenery as silhouettes.
export function buildForeground(make: MakeSurface, biome: Biome, wl: number): Surface[] {
  const k = Math.min(5, Math.max(2, Math.round(wl / 90)));
  const shade = mix(biome.layers[3], '#0a0a14', 0.72);
  const colors: PropColors = {dark: shade, light: shade, trunk: shade, rock: shade, accent: shade};
  const tall = biome.props.filter((kind) => !['flowers', 'mushroom', 'bones', 'fern'].includes(kind));
  return [0, 1].map((n) => {
    const s = make(34 * k, 30 * k);
    drawProp(s.ctx, tall[n % tall.length]!, 17 * k, 30 * k, k, colors);
    return s;
  });
}

const FAUNA: Record<Biome['fauna'], {body: string[]; legs: [string[], string[]]}> = {
  deer: {body: ['.......o.o', '.......ooo', '.ooooooo..', 'oooooooo..'], legs: [['.o.o..o.o.', '.o.o..o.o.'], ['.oo...oo..', 'o..o.o..o.']]},
  antelope: {body: ['........o.', '.......oo.', '.ooooooo..', 'oooooooo..'], legs: [['.o.o..o.o.', '.o.o..o.o.'], ['.oo...oo..', 'o..o.o..o.']]},
  camel: {body: ['........oo', '...oo...o.', '..oooo..o.', '.oooooooo.', '.ooooooo..'], legs: [['.o.o..o.o.', '.o.o..o.o.'], ['.oo...oo..', 'o..o.o..o.']]},
  fox: {body: ['.......o.o', 'o......ooo', 'oooooooo..'], legs: [['.o.o..o.o.'], ['..oo..oo..']]},
  sheep: {body: ['.oooooo...', 'oooooooooo', 'ooooooooo.'], legs: [['.o.o..o.o.'], ['..oo..oo..']]},
  heron: {body: ['...oo.....', '....ooo...', '...o......', '..ooo.....', '.oooo.....'], legs: [['..o.o.....', '..o.o.....', '..o.o.....'], ['..o.o.....', '..oo......', '..o.......']]},
};

// The biome's animal as two walking frames, small silhouettes that wander along the nearest hills.
export function buildFauna(make: MakeSurface, biome: Biome, hl: number): Surface[] {
  const u = unitFor(hl);
  const sprite = FAUNA[biome.fauna];
  const color = biome.fauna === 'sheep' ? '#f4f1e6' : mix(biome.layers[3], '#101018', 0.55);
  return sprite.legs.map((legs) => {
    const rows = [...sprite.body, ...legs];
    const s = make(10 * u, rows.length * u);
    s.ctx.fillStyle = color;
    rows.forEach((row, y) => [...row].forEach((ch, x) => ch === 'o' && s.ctx.fillRect(x * u, y * u, u, u)));
    return s;
  });
}

export type Built = {
  sky: Surface;
  backdrop: Surface;
  layers: Surface[];
  ground: Surface;
  blades: Surface[]; // two frames of a sway
  clouds: Surface[];
  fore: Surface[];
  fauna: Surface[];
  wl: number;
  hl: number;
};

export function buildAll(make: MakeSurface, biome: Biome, richness: number, wl: number, hl: number): Built {
  return {
    sky: buildSky(make, biome, wl, hl, richness),
    backdrop: buildBackdrop(make, biome, hl),
    layers: [0, 1, 2, 3].map((l) => buildLayer(make, biome, l, richness, hl)),
    ground: buildGround(make, biome, hl),
    blades: [buildBlades(make, biome, hl, 0), buildBlades(make, biome, hl, 1)],
    clouds: buildClouds(make, hl),
    fore: buildForeground(make, biome, wl),
    fauna: buildFauna(make, biome, hl),
    wl,
    hl,
  };
}

// A still picture of a biome (for the share picture): the same pieces, laid out without any motion.
export function composeStatic(ctx: CanvasRenderingContext2D, make: MakeSurface, biome: Biome, richness: number, offset: number, wl: number, hl: number): void {
  const b = buildAll(make, biome, richness, wl, hl);
  ctx.drawImage(b.sky.canvas, 0, 0);
  for (let x = -(Math.floor(offset * 0.03) % PERIOD); x < wl; x += PERIOD) ctx.drawImage(b.backdrop.canvas, x, 0);
  const speeds = [0.08, 0.2, 0.45, 1];
  b.layers.forEach((layer, i) => {
    const shift = ((Math.floor(offset * speeds[i]!) % PERIOD) + PERIOD) % PERIOD;
    for (let x = -shift; x < wl; x += PERIOD) ctx.drawImage(layer.canvas, x, 0);
  });
  const gh = groundHeight(hl);
  const shift = ((Math.floor(offset) % TILE) + TILE) % TILE;
  for (let x = -shift; x < wl; x += TILE) ctx.drawImage(b.ground.canvas, x, hl - gh);
}
