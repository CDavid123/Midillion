// The day's route: five different biomes, the same for everyone on the same day.

import {BIOMES} from '../data/biomes';
import type {Biome} from '../data/biomes';
import {seededShuffle} from './rng';

export const BIOMES_PER_DAY = 5;

export function routeForDay(day: number): Biome[] {
  const d = Math.max(1, Math.floor(day));
  return seededShuffle(BIOMES, d * 7919).slice(0, BIOMES_PER_DAY);
}
