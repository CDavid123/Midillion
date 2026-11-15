// Scenery that stands on the hills: trees, cacti, rocks, reeds, mesas and a volcano. Each is a small stack of
// rectangles scaled by `k` (a whole number), so it stays crisp. `x` is the centre and `base` is the ground line.

import type {PropKind} from '../data/biomes';

export type PropColors = {dark: string; light: string; trunk: string; rock: string; accent: string; snow?: boolean};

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
    case 'bush': {
      R(-5, -4, 10, 4, c.dark);
      R(-3, -6, 6, 2, c.dark);
      R(-4, -4, 3, 1, c.light);
      R(1, -6, 2, 1, c.light);
      break;
    }
    case 'flowers': {
      for (let j = 0; j < 4; j++) {
        R(-5 + j * 3, -3 - (j % 2), 1, 3 + (j % 2), c.dark);
        R(-5.5 + j * 3, -4.5 - (j % 2), 2, 2, j % 2 ? c.accent : '#ffffff');
      }
      break;
    }
    case 'mushroom': {
      R(-1, -4, 2, 4, '#efe6d2');
      R(-4, -7, 8, 3, c.accent);
      R(-3, -8, 6, 1, c.accent);
      R(-2, -6, 1, 1, '#ffffff');
      R(1, -7, 1, 1, '#ffffff');
      break;
    }
    case 'bones': {
      R(-6, -2, 12, 1, '#efe6d2');
      for (let j = 0; j < 4; j++) R(-5 + j * 3, -5, 1, 4, '#efe6d2');
      R(5, -4, 3, 3, '#efe6d2');
      break;
    }
    case 'iceblock': {
      R(-4, -7, 8, 7, '#bfe3f2');
      R(-4, -7, 8, 1, '#ffffff');
      R(-4, -7, 1, 7, '#e6f6fc');
      R(1, -4, 2, 3, '#93c7dd');
      break;
    }
    case 'deadtree': {
      R(-1, -12, 2, 12, c.trunk);
      R(-5, -9, 4, 1, c.trunk);
      R(-5, -12, 1, 3, c.trunk);
      R(1, -7, 5, 1, c.trunk);
      R(5, -11, 1, 4, c.trunk);
      R(-1, -14, 1, 2, c.trunk);
      break;
    }
    case 'termite': {
      R(-3, -4, 6, 4, c.rock);
      R(-2, -9, 4, 5, c.rock);
      R(-1, -12, 2, 3, c.rock);
      R(-2, -9, 1, 5, c.light);
      break;
    }
    case 'boulder': {
      R(-8, -5, 16, 5, c.rock);
      R(-6, -8, 11, 3, c.rock);
      R(-3, -10, 6, 2, c.rock);
      R(-6, -8, 4, 1, c.light);
      R(-8, -5, 3, 1, c.light);
      if (c.snow) R(-3, -10, 6, 1, '#ffffff');
      break;
    }
    case 'fern': {
      for (let j = 0; j < 5; j++) {
        R(-j * 1.6, -2 - j * 1.4, 1.6, 1.4, j % 2 ? c.light : c.dark);
        R(j * 1.6, -2 - j * 1.4, 1.6, 1.4, j % 2 ? c.dark : c.light);
      }
      R(-0.5, -3, 1, 3, c.dark);
      break;
    }
    // Landmarks: one per biome, bigger and rarer than the rest.
    case 'windmill': {
      R(-3, -14, 6, 14, '#efe6d2');
      R(-4, -16, 8, 2, c.trunk);
      R(-1, -5, 2, 5, c.trunk);
      R(-0.5, -26, 1, 20, c.trunk);
      R(-10, -16.5, 20, 1, c.trunk);
      R(-0.5, -26, 3, 6, '#ffffff');
      R(-2.5, -12, 3, 6, '#ffffff');
      R(-10, -16.5, 6, 3, '#ffffff');
      R(4, -18.5, 6, 3, '#ffffff');
      break;
    }
    case 'cabin': {
      R(-7, -7, 14, 7, c.trunk);
      for (let j = 0; j < 3; j++) R(-7, -6 + j * 2, 14, 1, '#6a4e36');
      for (let j = 0; j < 6; j++) R(-9 + j, -8 - j, 18 - j * 2, 1, c.snow ? '#ffffff' : '#7a2c20');
      R(-1.5, -4, 3, 4, '#2a2a3a');
      R(3, -5, 2, 2, c.accent);
      R(4, -15, 2, 4, '#5a5a6c');
      break;
    }
    case 'pyramid': {
      for (let j = 0; j < 14; j++) {
        R(-14 + j, -j - 1, 28 - j * 2, 1, c.rock);
        R(-14 + j, -j - 1, 14 - j, 1, c.light);
      }
      R(-1, -3, 2, 3, '#2a2a3a');
      break;
    }
    case 'igloo': {
      for (let j = 0; j <= 8; j++) {
        const half = Math.floor(Math.sqrt(64 - j * j));
        R(-half, -j - 1, half * 2, 1, j > 5 ? '#ffffff' : '#f2f8ff');
      }
      R(-8, -1, 16, 1, '#bcd7e6');
      R(-5, -5, 4, 1, '#bcd7e6');
      R(1, -4, 5, 1, '#bcd7e6');
      R(-2, -7, 4, 1, '#bcd7e6');
      R(-2, -4, 4, 4, '#2a3a4f');
      break;
    }
    case 'temple': {
      for (let j = 0; j < 4; j++) R(-12 + j * 2.5, -3 - j * 3, 24 - j * 5, 3, j % 2 ? c.light : c.rock);
      R(-3, -17, 6, 5, c.rock);
      R(-4, -18, 8, 1, c.light);
      R(-1, -15, 2, 3, '#2a2a3a');
      R(-1, -3, 2, 3, '#2a2a3a');
      R(-12, -3, 3, 1, c.dark);
      R(6, -6, 4, 1, c.dark);
      break;
    }
    case 'lavafall': {
      R(-9, -16, 18, 16, c.rock);
      R(-7, -19, 14, 3, c.rock);
      R(-9, -16, 18, 1, c.light);
      R(-2, -19, 4, 19, '#ff7a2a');
      R(-1, -19, 2, 19, '#ffd166');
      R(-5, -1, 10, 1, '#ffd166');
      break;
    }
    case 'baobab': {
      R(-3, -12, 6, 12, c.trunk);
      R(-4, -4, 8, 4, c.trunk);
      R(-9, -14, 18, 2, c.trunk);
      R(-9, -17, 2, 3, c.trunk);
      R(7, -17, 2, 3, c.trunk);
      R(-1, -18, 2, 4, c.trunk);
      R(-11, -19, 6, 3, c.dark);
      R(5, -19, 6, 3, c.dark);
      R(-3, -21, 6, 3, c.dark);
      R(-10, -19, 3, 1, c.light);
      break;
    }
    case 'stilthut': {
      R(-6, -6, 1, 6, c.trunk);
      R(5, -6, 1, 6, c.trunk);
      R(-8, -7, 16, 1, c.trunk);
      R(-6, -12, 12, 5, '#6a4e36');
      for (let j = 0; j < 5; j++) R(-8 + j, -13 - j, 16 - j * 2, 1, c.light);
      R(-1, -11, 2, 4, '#2a2a3a');
      R(-10, -3, 3, 1, c.trunk);
      break;
    }
    case 'arch': {
      R(-12, -18, 6, 18, c.rock);
      R(6, -14, 6, 14, c.rock);
      R(-12, -22, 22, 5, c.rock);
      R(-12, -22, 22, 1, c.light);
      R(-12, -18, 1, 18, c.light);
      R(-10, -12, 3, 1, c.light);
      R(7, -8, 3, 1, c.light);
      break;
    }
  }
}
