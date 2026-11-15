// The little traveller drawn on the scene: Midillion's own pixel character with a thruster pack. A flame
// trails behind it in proportion to the thrust.

const SPRITE = [
  '...oooo...',
  '..obbbbo..',
  '.obbbbbbo.',
  '.obwoobwo.',
  '.obbbbbbo.',
  'goobbbbbo.',
  'goobbbbbo.',
  '.obbbbbbo.',
  '..oo..oo..',
  '..oo..oo..',
];

const COLORS: Record<string, string> = {o: '#2a2a3a', b: '#c23d22', w: '#ffffff', g: '#7a7a8c'};
const FLAME_COLORS = ['#ffd166', '#ff9f1c', '#e4572e'];

export const CREATURE_W = 10;
export const CREATURE_H = 10;

// `x` and `y` are the sprite's top left corner; `thrust` is 0 to 1; `tick` makes the flame flicker.
export function drawCreature(ctx: CanvasRenderingContext2D, x: number, y: number, thrust: number, tick: number): void {
  SPRITE.forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      const color = COLORS[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + dx, y + dy, 1, 1);
      }
    });
  });
  // The flame leaves the thruster pack (the two grey rows on the left side) and trails backwards.
  const length = Math.round(thrust * 14) + (thrust > 0 ? (tick % 2) : 0);
  for (let i = 1; i <= length; i++) {
    const color = FLAME_COLORS[Math.min(2, Math.floor((i / Math.max(1, length)) * 3))]!;
    ctx.fillStyle = color;
    const spread = i > 6 ? 1 : 0;
    ctx.fillRect(x - i, y + 5, 1, 2 + spread);
  }
}
