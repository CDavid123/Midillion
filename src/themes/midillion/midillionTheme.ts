/**
 * The Midillion theme: Astryx's Neutral theme turned into a warm, light 8-bit surface.
 * Cream paper, dark ink, one vermilion accent, square corners, hard outlines.
 * Press Start 2P for headings, the system font for body text so typing stays easy to read.
 *
 * After editing, rebuild with:
 *   npx astryx theme build src/themes/midillion/midillionTheme.ts
 */
import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

const CREAM = '#f4ecd8';
const PANEL = '#fffaf0';
const INK = '#2a2a3a';
const MUTED = '#5a5a6e';
const VERMILION = '#c23d22';

export const midillionTheme = defineTheme({
  name: 'midillion',
  extends: neutralTheme,

  typography: {
    scale: {base: 17, ratio: 1.2},
    body: {family: 'system-ui', fallbacks: '-apple-system, "Segoe UI", sans-serif'},
    heading: {family: 'Press Start 2P', fallbacks: 'system-ui, sans-serif', weight: 'normal'},
  },

  radius: {base: 0, multiplier: 1},

  tokens: {
    '--color-accent': VERMILION,
    '--color-on-accent': '#ffffff',
    '--color-accent-muted': `${VERMILION}22`,
    '--color-text-accent': VERMILION,
    '--color-icon-accent': VERMILION,

    '--color-background-body': CREAM,
    '--color-background-surface': PANEL,
    '--color-background-card': PANEL,
    '--color-background-popover': PANEL,
    '--color-background-muted': '#ebe0c6',

    '--color-text-primary': INK,
    '--color-text-secondary': MUTED,
    '--color-text-disabled': '#8b8b9c',
    '--color-icon-primary': INK,
    '--color-icon-secondary': MUTED,
    '--color-icon-disabled': '#8b8b9c',

    '--color-border': '#cfc3a6',
    '--color-border-emphasized': INK,
  },
});
