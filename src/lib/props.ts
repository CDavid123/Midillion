// Scenery that stands on the hills: trees, cacti, rocks, reeds, mesas and a volcano. Each is a small stack of
// rectangles scaled by `k` (a whole number), so it stays crisp. `x` is the centre and `base` is the ground line.

import type {PropKind} from '../data/biomes';

export type PropColors = {dark: string; light: string; trunk: string; rock: string; snow?: boolean};

function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

export function drawProp(ctx: CanvasRenderingContext2D, kind: PropKind, x: number, base: number, k: number, c: PropColors): void {
  const R = (dx: number, dy: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + dx * k), Math.round(base + dy * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
  };

  switch (kind) {
    case 'pine': {
      R(-1, -3, 2, 3, c.trunk);
      for (let t = 0; t < 5; t++) {
        const w = 3 + t * 2;
        R(-w / 2, -3 - (5 - t) * 2, w, 2, c.dark);
        R(-w / 2, -3 - (5 - t) * 2, 1, 2, c.light);
        if (c.snow) R(-w / 2 + 1, -3 - (5 - t) * 2, w - 2, 1, c.light);
      }
      break;
    }
    case 'round-tree': {
      R(-1, -6, 2, 6, c.trunk);
      disc(ctx, Math.round(x), Math.round(base - 10 * k), Math.round(5 * k), c.dark);
      disc(ctx, Math.round(x - 1.5 * k), Math.round(base - 11.5 * k), Math.round(3 * k), c.light);
      break;
    }
    case 'palm': {
      for (let i = 0; i < 8; i++) R(Math.floor(i * 0.4) - 1, -2 - i * 2, 2, 2, c.trunk);
      const tx = 2;
      const ty = -18;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          R(tx + dir * i * 1.2 - 0.5, ty + Math.floor((i * i) / 4), 1.5, 1.2, i % 2 ? c.light : c.dark);
        }
      }
      R(tx - 1, ty - 3, 2, 3, c.dark);
      R(tx - 3, ty - 1, 6, 1.2, c.light);
      break;
    }
    case 'cactus': {
      R(-1.5, -14, 3, 14, c.dark);
      R(-0.5, -14, 1, 14, c.light);
      R(-6, -9, 4, 2, c.dark);
      R(-6, -12, 2, 5, c.dark);
      R(2, -7, 4, 2, c.dark);
      R(4, -10, 2, 5, c.dark);
      break;
    }
    case 'rock': {
      R(-5, -3, 10, 3, c.rock);
      R(-3, -5, 6, 2, c.rock);
      R(-5, -3, 3, 1, c.light);
      break;
    }
    case 'acacia': {
      R(-1, -10, 2, 10, c.trunk);
      R(-1, -8, -3, 1, c.trunk);
      R(-8, -13, 16, 3, c.dark);
      R(-5, -15, 10, 2, c.dark);
      R(-8, -13, 16, 1, c.light);
      break;
    }
    case 'reed': {
      for (let j = 0; j < 5; j++) {
        const h = 8 + (j % 3) * 3;
        R(-5 + j * 2.4, -h, 1, h, c.dark);
        if (j % 2 === 0) R(-5.5 + j * 2.4, -h - 1, 2, 3, c.trunk);
      }
      break;
    }
    case 'mesa': {
      R(-9, -10, 18, 10, c.dark);
      R(-9, -10, 18, 2, c.light);
      R(-9, -6, 18, 1, c.light);
      R(-9, -3, 18, 1, c.light);
      break;
    }
    case 'volcano': {
      for (let i = 0; i < 12; i++) R(-(2 + i), -(12 - i), 4 + i * 2, 1, c.dark);
      R(-2, -12, 4, 1, c.light);
      R(-1, -11, 2, 7, c.light);
      R(2, -8, 1, 4, c.light);
      break;
    }
  }
}
