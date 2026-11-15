// Small 12 by 12 pixel icons for the verdicts, made of coloured squares. A pixel is a colour or null (empty).

import type {IconName} from './verdict';

export const ICON_SIZE = 12;
export type IconPixels = (string | null)[][];

const INK = '#2a2a3a';
const RED = '#c23d22';
const YELLOW = '#ffd166';
const WHITE = '#ffffff';
const BLUE = '#2e86ab';
const GREEN = '#3f8f4f';
const SKIN = '#ffd9b3';

const blank = (): IconPixels => Array.from({length: ICON_SIZE}, () => Array<string | null>(ICON_SIZE).fill(null));

function fromRows(rows: readonly string[], colors: Record<string, string>): IconPixels {
  const grid = blank();
  rows.forEach((row, y) => [...row].forEach((ch, x) => (grid[y]![x] = colors[ch] ?? null)));
  return grid;
}

function disc(grid: IconPixels, cx: number, cy: number, r: number, color: string): void {
  for (let y = 0; y < ICON_SIZE; y++) for (let x = 0; x < ICON_SIZE; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) grid[y]![x] = color;
}

function rings(inner: string, mid: string, outer: string): IconPixels {
  const grid = blank();
  disc(grid, 5.5, 5.5, 5.9, INK);
  disc(grid, 5.5, 5.5, 5.1, outer);
  disc(grid, 5.5, 5.5, 3.6, WHITE);
  disc(grid, 5.5, 5.5, 2.7, mid);
  disc(grid, 5.5, 5.5, 1.4, inner);
  return grid;
}

export function iconPixels(icon: IconName): IconPixels {
  switch (icon) {
    case 'star':
      return fromRows(
        [
          '.....oo.....',
          '.....oo.....',
          '....oyyo....',
          '....oyyo....',
          'ooooyyyyoooo',
          'oyyyyyyyyyyo',
          '.oyyyyyyyyo.',
          '..oyyyyyyo..',
          '..oyyyyyyo..',
          '.oyyyooyyyo.',
          '.oyyo..oyyo.',
          '.ooo....ooo.',
        ],
        {o: INK, y: YELLOW},
      );
    case 'target':
      return rings(YELLOW, RED, WHITE);
    case 'nearly':
      return rings(WHITE, BLUE, WHITE);
    case 'zzz':
      return fromRows(
        [
          '............',
          '.oooooo.....',
          '.....oo.....',
          '....oo......',
          '...oo.......',
          '.oooooo.....',
          '............',
          '.......ooooo',
          '..........o.',
          '.........o..',
          '........o...',
          '.......ooooo',
        ],
        {o: BLUE},
      );
    case 'question':
      return fromRows(
        [
          '............',
          '...oooooo...',
          '..oo....oo..',
          '..oo....oo..',
          '........oo..',
          '.......oo...',
          '......oo....',
          '......oo....',
          '............',
          '......oo....',
          '......oo....',
          '............',
        ],
        {o: RED},
      );
    case 'compass': {
      const grid = blank();
      disc(grid, 5.5, 5.5, 5.9, INK);
      disc(grid, 5.5, 5.5, 5.0, WHITE);
      // The needle: the north half red, the south half ink, running from bottom left to top right.
      for (let i = 0; i < 7; i++) {
        grid[8 - i]![3 + i] = i >= 3 ? RED : INK;
        if (i > 0 && i < 6) grid[8 - i]![4 + i] = i >= 3 ? RED : INK;
      }
      return grid;
    }
    case 'crowd': {
      const grid = blank();
      const people: Array<[number, string]> = [[2.5, RED], [6, BLUE], [9.5, GREEN]];
      people.forEach(([cx, body], i) => {
        const headY = i === 1 ? 2.5 : 3.5;
        disc(grid, cx, headY, 1.7, SKIN);
        for (let y = Math.round(headY + 2); y < 11; y++) {
          for (let x = Math.round(cx - 2); x <= Math.round(cx + 2); x++) if (x >= 0 && x < ICON_SIZE) grid[y]![x] = body;
        }
      });
      return grid;
    }
  }
}
