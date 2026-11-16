// Draws Midillion's share picture: a strip of the seven places the trip reached, the distance, and one icon per prompt.
// Midillion's own layout.

import type {Biome} from '../data/biomes';
import {ICON_SIZE, iconPixels} from './icons';
import {composeStatic, domSurface} from './layers';
import {biomeIndexAt} from './route';
import type {IconName} from './verdict';

export const SHARE_W = 1080;
export const SHARE_H = 1350;

type Input = {day: number; distance: number; score: number; route: readonly Biome[]; icons: readonly IconName[]; points: readonly number[]};

const CREAM = '#f4ecd8';
const INK = '#2a2a3a';
const MUTED = '#5a5a6e';

export async function drawShareImage(input: Input): Promise<Blob> {
  try {
    await document.fonts.load("20px 'Press Start 2P'");
  } catch {
    // Fall back to the default font.
  }
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = "64px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText('MIDILLION', SHARE_W / 2, 130);
  ctx.fillStyle = MUTED;
  ctx.font = "26px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText(`DAY ${input.day}`, SHARE_W / 2, 190);

  // The strip: one slice per biome, drawn small and scaled up crisp.
  const n = input.route.length;
  const stripX = 60;
  const stripW = SHARE_W - 120;
  const sliceW = stripW / n;
  const stripY = 240;
  const stripH = 460;
  const off = document.createElement('canvas');
  off.width = Math.round(sliceW / 3);
  off.height = Math.round(stripH / 3);
  const offCtx = off.getContext('2d');
  if (!offCtx) throw new Error('No canvas');
  // Slice i is the place you stood after prompt i, so a weak trip stays on the plains and a strong one reaches the wild end.
  let metres = 0;
  input.route.forEach((_, i) => {
    metres += (input.points[i] ?? 0) * 10;
    const biome = input.route[biomeIndexAt(input.route, metres)]!;
    offCtx.clearRect(0, 0, off.width, off.height);
    composeStatic(offCtx, domSurface, biome, Math.min(1, metres / (n * 1000)), 40 + i * 53, off.width, off.height);
    ctx.drawImage(off, stripX + i * sliceW, stripY, sliceW, stripH);
  });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(stripX, stripY, stripW, stripH);

  // One icon per prompt under its slice, with the points.
  input.icons.forEach((icon, i) => {
    const cx = stripX + i * sliceW + sliceW / 2;
    const px = 9;
    const size = ICON_SIZE * px;
    iconPixels(icon).forEach((row, y) => row.forEach((color, x) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(cx - size / 2 + x * px), 740 + y * px, px, px);
    }));
    ctx.fillStyle = INK;
    ctx.font = "20px 'Press Start 2P', system-ui, sans-serif";
    ctx.fillText(String(input.points[i] ?? 0), cx, 740 + size + 36);
  });

  ctx.fillStyle = INK;
  ctx.font = "84px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText(`${input.distance.toLocaleString('en-US')} M`, SHARE_W / 2, 1060);
  ctx.fillStyle = MUTED;
  ctx.font = "28px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText(`${input.score} POINTS`, SHARE_W / 2, 1130);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
}
