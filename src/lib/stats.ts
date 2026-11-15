// Stats from the history of finished days. Pure.

import type {DayRecord} from './save';

export type Stats = {played: number; average: number; best: number; streak: number; maxStreak: number};

export function computeStats(history: readonly DayRecord[], today: number): Stats {
  const days = new Set(history.map((r) => r.day));
  const distances = history.map((r) => r.distance);

  // The current streak counts back from today if today is played, otherwise from yesterday.
  let streak = 0;
  for (let d = days.has(today) ? today : today - 1; days.has(d); d--) streak++;

  let maxStreak = 0;
  let run = 0;
  for (const d of [...days].sort((a, b) => a - b)) {
    run = days.has(d - 1) ? run + 1 : 1;
    maxStreak = Math.max(maxStreak, run);
  }

  return {
    played: history.length,
    average: distances.length ? Math.round(distances.reduce((a, b) => a + b, 0) / distances.length) : 0,
    best: distances.length ? Math.max(...distances) : 0,
    streak,
    maxStreak,
  };
}
