// The day's route: five different biomes, the same for everyone on the same day. It always starts on the plains and
// then goes from calm to dramatic, so the world gets more interesting the further you travel.

import {BIOMES} from '../data/biomes';
import type {Biome} from '../data/biomes';
import {seededShuffle} from './rng';

export const BIOMES_PER_DAY = 7;

export function routeForDay(day: number): Biome[] {
  const d = Math.max(1, Math.floor(day));
  const plains = BIOMES.find((b) => b.id === 'plains')!;
  const others = seededShuffle(BIOMES.filter((b) => b !== plains), d * 7919).slice(0, BIOMES_PER_DAY - 1);
  return [plains, ...others.sort((a, b) => a.interest - b.interest)];
}

/** The biome you stand in after travelling this far: the last biome starts at 5,000 m (an average score of about 71), so better answers reach wilder places. */
export const LAST_BIOME_AT = 5000;
export const biomeIndexAt = (route: readonly Biome[], metres: number): number =>
  Math.max(0, Math.min(route.length - 1, Math.floor((metres / LAST_BIOME_AT) * (route.length - 1))));
