// Things drifting in the air: snow, embers, dust, pollen and fireflies. Positions come from a fixed formula of the
// particle's number, the scroll offset and the tick, so nothing is stored and a given moment always looks the same.

import type {ParticleKind} from '../data/biomes';

const hash = (i: number, salt: number): number => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const wrap = (v: number, m: number): number => ((v % m) + m) % m;

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  kind: ParticleKind,
  accent: string,
  offset: number,
  tick: number,
  w: number,
  h: number,
  u: number,
  amount = 1,
): void {
  const dot = (x: number, y: number, size: number, color: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), size, size);
  };

  switch (kind) {
    case 'snow':
      for (let i = 0; i < Math.floor(80 * amount); i++) {
        const sx = wrap(hash(i, 1) * w + Math.sin(tick * 0.02 + i) * 6 * u - offset * 0.5, w);
        const sy = wrap(hash(i, 2) * h + tick * (0.35 + hash(i, 3) * 0.7) * u * 0.5, h);
        dot(sx, sy, hash(i, 4) > 0.7 ? 2 * u : u, '#ffffff', 0.9);
      }
      break;
    case 'embers':
      for (let i = 0; i < Math.floor(50 * amount); i++) {
        const sy = h - wrap(hash(i, 2) * h + tick * (0.4 + hash(i, 3)) * u * 0.5, h);
        const sx = wrap(hash(i, 1) * w - offset * 0.8 + Math.sin(tick * 0.03 + i) * 5 * u, w);
        const fade = sy / h;
        dot(sx, sy, hash(i, 4) > 0.6 ? 2 * u : u, hash(i, 5) > 0.5 ? '#ffd166' : '#ff7a2a', 0.3 + fade * 0.7);
      }
      break;
    case 'dust':
      for (let i = 0; i < Math.floor(28 * amount); i++) {
        const sx = wrap(hash(i, 1) * w - offset * (1.1 + hash(i, 3) * 0.6), w);
        const sy = h * (0.45 + hash(i, 2) * 0.4);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#fff6df';
        ctx.fillRect(Math.round(sx), Math.round(sy), Math.round((5 + hash(i, 4) * 9) * u), u);
      }
      break;
    case 'pollen':
      for (let i = 0; i < Math.floor(44 * amount); i++) {
        const sx = wrap(hash(i, 1) * w - offset * 0.7 + Math.sin(tick * 0.03 + i) * 8 * u, w);
        const sy = h * (0.2 + hash(i, 2) * 0.55) + Math.sin(tick * 0.04 + i * 2) * 4 * u;
        dot(sx, sy, u, hash(i, 5) > 0.5 ? '#fff3a3' : accent, 0.75);
      }
      break;
    case 'fireflies':
      for (let i = 0; i < Math.floor(28 * amount); i++) {
        const sx = wrap(hash(i, 1) * w - offset * 0.6 + Math.sin(tick * 0.02 + i) * 6 * u, w);
        const sy = h * (0.45 + hash(i, 2) * 0.4) + Math.sin(tick * 0.03 + i * 3) * 5 * u;
        const blink = (Math.sin(tick * 0.07 + i * 3) + 1) / 2;
        dot(sx, sy, 2 * u, '#f6ff7a', 0.15 + blink * 0.85);
      }
      break;
  }
  ctx.globalAlpha = 1;
}
