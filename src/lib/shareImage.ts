// Draws Midillion's share picture: one big scene of the furthest place the trip reached with the traveller flying, the
// distance, the ranking (or the points), one icon per prompt and the game's address.
// Midillion's own layout.

import type {Biome} from '../data/biomes';
import {ICON_SIZE, iconPixels} from './icons';
import {CREATURE_H, drawCreature} from './creature';
import {composeStatic, domSurface, groundHeight} from './layers';
import {biomeIndexAt} from './route';
import type {IconName} from './verdict';

export const SHARE_W = 1080;
export const SHARE_H = 1350;

type Input = {day: number; distance: number; score: number; route: readonly Biome[]; icons: readonly IconName[]; points: readonly number[]; beat: number | null};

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

  // The scene: one big still of the furthest place the trip reached, with the traveller mid-flight. Drawn small, scaled up crisp.
  const SCALE = 4;
  const sceneH = 780;
  const wl = SHARE_W / SCALE;
  const hl = sceneH / SCALE;
  const off = document.createElement('canvas');
  off.width = wl;
  off.height = hl;
  const offCtx = off.getContext('2d');
  if (!offCtx) throw new Error('No canvas');
  const n = input.route.length;
  const biome = input.route[biomeIndexAt(input.route, input.distance)]!;
  composeStatic(offCtx, domSurface, biome, Math.min(1, input.distance / (n * 1000)), 40 + input.day * 53, wl, hl);
  const groundTop = hl - groundHeight(hl);
  drawCreature(offCtx, Math.round(wl * 0.42), groundTop - CREATURE_H - 14, 1, 7, 1, 0, {shadowY: groundTop + 2});
  ctx.drawImage(off, 0, 0, SHARE_W, sceneH);

  // The wordmark on the sky, with a hard pixel shadow so it reads on any biome.
  const shadowed = (text: string, x: number, y: number, size: number) => {
    ctx.font = `${size}px 'Press Start 2P', system-ui, sans-serif`;
    ctx.fillStyle = INK;
    ctx.fillText(text, x + size / 8, y + size / 8);
    ctx.fillStyle = CREAM;
    ctx.fillText(text, x, y);
  };
  ctx.textAlign = 'left';
  shadowed('MIDILLION', 56, 104, 48);
  ctx.textAlign = 'right';
  shadowed(`#${input.day}`, SHARE_W - 56, 104, 48);

  // The panel: the distance, the ranking or the points, the seven verdicts, the address.
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, sceneH, SHARE_W, SHARE_H - sceneH);
  ctx.fillStyle = INK;
  ctx.fillRect(0, sceneH, SHARE_W, 8);
  ctx.textAlign = 'center';
  ctx.font = "112px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText(`${input.distance.toLocaleString('en-US')} M`, SHARE_W / 2, sceneH + 190);
  ctx.fillStyle = MUTED;
  ctx.font = "28px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText(input.beat === null ? `${input.score} POINTS` : `BEAT ${input.beat}% OF PLAYERS`, SHARE_W / 2, sceneH + 260);

  const px = 7;
  const size = ICON_SIZE * px;
  const gap = (SHARE_W - 120 - size * n) / Math.max(1, n - 1);
  input.icons.forEach((icon, i) => {
    const left = 60 + i * (size + gap);
    iconPixels(icon).forEach((row, y) => row.forEach((color, x) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(left + x * px, sceneH + 320 + y * px, px, px);
    }));
    ctx.fillStyle = INK;
    ctx.font = "20px 'Press Start 2P', system-ui, sans-serif";
    ctx.fillText(String(input.points[i] ?? 0), left + size / 2, sceneH + 320 + size + 36);
  });

  ctx.fillStyle = MUTED;
  ctx.font = "22px 'Press Start 2P', system-ui, sans-serif";
  ctx.fillText(location.host, SHARE_W / 2, SHARE_H - 44);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
}
