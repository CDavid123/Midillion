// Things that stand beside the road during a launch, like Krillion's depth lines: a flag at each tier's distance, so
// you see which ones you fly past and which you fall short of, a post at each whole kilometre of the trip, and an arch
// at the end of a perfect run. Positions are in metres from where the launch starts.

import {distanceFor} from './score';

export type Marker = {metres: number; kind: 'flag' | 'post' | 'arch'; label: string};

export const TIERS: readonly {score: number; label: string}[] = [
  {score: 25, label: '25'},
  {score: 50, label: '50'},
  {score: 80, label: 'BULLSEYE'},
  {score: 100, label: 'DEAD CENTRE'},
];

/** `from` is the distance already travelled, `gain` what this launch adds, `goal` the length of a perfect trip. */
export function markersFor(from: number, gain: number, goal: number): Marker[] {
  const out: Marker[] = TIERS.map((t) => ({metres: distanceFor(t.score), kind: 'flag' as const, label: t.label}));
  for (let km = Math.floor(from / 1000) + 1; km * 1000 <= from + gain; km++) {
    const metres = km * 1000 - from;
    if (km * 1000 >= goal) out.push({metres, kind: 'arch', label: 'A PERFECT RUN ENDS HERE'});
    else out.push({metres, kind: 'post', label: `${km} KM`});
  }
  return out;
}
