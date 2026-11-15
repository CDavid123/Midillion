// The traveller: Midillion's own little round explorer with a visor and a thruster pack. 16 by 16 pixels, with a
// walking cycle, a flying pose while thrusting, a blink, a shadow and a flame that trails behind.

export const CREATURE_W = 16;
export const CREATURE_H = 16;

const BODY = [
  '....oooooooo....',
  '..oooBBBBBBooo..',
  '.oBBBBBBBBBBBBo.',
  'oBBBBBBBBBBBBBBo',
  'oBBvvvvvvvvvvBBo',
  'oBBvWWvvvvWWvBBo',
  'oBBvvvvvvvvvvBBo',
  'oBBBBBBBBBBBBBBo',
  'oBBBBBHHHBBBBBBo',
  'obBBBBBBBBBBBBbo',
  'obbBBBBBBBBBBbbo',
  '.obbbbbbbbbbbbo.',
  '..oooooooooooo..',
];

const LEGS: Record<'stand' | 'stride' | 'cross' | 'fly', string[]> = {
  stand: ['...oLLo....oLLo.', '...oLLo....oLLo.', '...ooooo..ooooo.'],
  stride: ['....oLLo..oLLo..', '....oLLo..oLLo..', '...ooooo..ooooo.'],
  cross: ['....oLLo..oLLo..', '.....oLLooLLo...', '......oooooo....'],
  fly: ['....oLLo..oLLo..', '....oooo..oooo..', '................'],
};

const PACK = ['ooo', 'oGg', 'oGg', 'oGg', 'oGg', 'oGg', 'ooo'];

const COLORS: Record<string, string> = {
  o: '#2a2a3a',
  B: '#c23d22',
  b: '#8f2c18',
  H: '#e8694a',
  v: '#1f2a44',
  W: '#ffffff',
  L: '#3b3b52',
  G: '#5a5a6c',
  g: '#8a8a9c',
};
const FLAME_COLORS = ['#fff3b0', '#ffd166', '#ff9f1c', '#e4572e'];

export type Pose = 'stand' | 'stride' | 'cross' | 'fly';

// Which pose at this moment: flying while thrusting, otherwise a walking cycle whose pace follows the scene's speed.
export function poseAt(thrust: number, tick: number, speed: number): Pose {
  if (thrust > 0.2) return 'fly';
  const period = Math.max(3, Math.round(11 - speed * 8));
  const step = Math.floor(tick / period) % 4;
  return (['stand', 'stride', 'stand', 'cross'] as const)[step]!;
}

function drawRows(ctx: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number, s: number, blink = false): void {
  rows.forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      let color = COLORS[ch];
      if (blink && ch === 'W') color = COLORS.v;
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + dx * s, y + dy * s, s, s);
      }
    });
  });
}

// `x` and `y` are the sprite's top left corner, `s` makes each sprite pixel an s by s block, `thrust` is 0 to 1.
export function drawCreature(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  thrust: number,
  tick: number,
  s: number,
  speed = 0,
  opts: {stepTick?: number; shadowY?: number} = {},
): void {
  const pose = poseAt(thrust, opts.stepTick ?? tick, speed);
  const hover = pose === 'fly' ? -Math.round(Math.abs(Math.sin(tick / 6)) * 2) * s : 0;
  const top = y + hover;

  // A soft shadow on the ground (smaller while flying).
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  const shadowW = pose === 'fly' ? 10 : 14;
  ctx.fillRect(x + ((CREATURE_W - shadowW) / 2) * s, opts.shadowY ?? y + (CREATURE_H - 1) * s + s, shadowW * s, s);

  // The thruster pack on the back, then the body and legs.
  drawRows(ctx, PACK, x - 3 * s, top + 5 * s, s);
  const blink = tick % 120 < 4;
  drawRows(ctx, BODY, x, top, s, blink);
  drawRows(ctx, LEGS[pose], x, top + BODY.length * s, s);

  // The flame leaves the pack nozzle and trails backwards, tapering, with a few sparks.
  const length = Math.round(thrust * 22) + (thrust > 0 ? tick % 2 : 0);
  for (let i = 1; i <= length; i++) {
    const t = i / Math.max(1, length);
    ctx.fillStyle = FLAME_COLORS[Math.min(3, Math.floor(t * 4))]!;
    const thickness = Math.max(1, Math.round((1 - t) * 4 + 1));
    ctx.fillRect(x - 3 * s - i * s, top + 8 * s - Math.floor(thickness / 2) * s, s, thickness * s);
  }
  if (thrust > 0.2) {
    ctx.fillStyle = 'rgba(255, 220, 160, 0.7)';
    for (let i = 0; i < 5; i++) {
      const sx = x - 3 * s - (length + 2 + i * 3 + (tick % 3)) * s;
      ctx.fillRect(sx, top + (6 + ((i * 7 + tick) % 5)) * s, s, s);
    }
  }
}
