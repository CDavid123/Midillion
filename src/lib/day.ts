// The day number: day 1 is the launch date, and it follows the player's LOCAL date, so a new set of prompts appears
// at the player's own midnight.

export const LAUNCH_DATE = '2026-11-17';

const DAY_MS = 86_400_000;

function localDayIndex(d: Date): number {
  // Compare local calendar dates through UTC midnights, so daylight saving never adds or drops a day.
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
}

const [LY, LM, LD] = LAUNCH_DATE.split('-').map(Number) as [number, number, number];
const LAUNCH_INDEX = Math.round(Date.UTC(LY, LM - 1, LD) / DAY_MS);

export function dayNumber(now: Date = new Date()): number {
  return Math.max(1, localDayIndex(now) - LAUNCH_INDEX + 1);
}

export function msUntilMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}
