// The daily ranking: after a daily trip the browser sends the distance once and gets back where it stands among the
// day's players. The browser signs in anonymously with Supabase (no name, no email), so the player id is issued by the
// server and cannot be made up per call. Only the score is sent, never a typed answer. Any failure (offline, no backend
// configured, anonymous sign-in switched off) gives null and the end screen simply shows no ranking.

import {accessToken, backend, defaultStore} from './auth';
import type {Backend} from './auth';
import type {Store} from './settings';

export type Ranking = {players: number; beaten: number; distance: number; buckets: number[]};

export const MIN_PLAYERS = 5; // below this a percentage would mean nothing

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

export function parseRanking(v: unknown): Ranking | null {
  const r = v as Partial<Ranking> | null;
  if (!r || !isCount(r.players) || !isCount(r.beaten) || !isCount(r.distance)) return null;
  if (!Array.isArray(r.buckets) || r.buckets.length !== 7 || !r.buckets.every(isCount)) return null;
  if (r.players < 1 || r.beaten >= r.players) return null;
  return {players: r.players, beaten: r.beaten, distance: r.distance, buckets: r.buckets};
}

/** The share of the other players this trip beat, 0 to 100, or null when there are too few players to say. */
export function beatPercent(r: Ranking): number | null {
  return r.players < MIN_PLAYERS ? null : Math.round((100 * r.beaten) / (r.players - 1));
}

export function rankLine(r: Ranking): string {
  const pct = beatPercent(r);
  if (pct !== null) return `Your trip beat ${pct}% of today's ${r.players.toLocaleString('en-US')} players.`;
  return r.players === 1 ? 'You are the first player today.' : `You are one of the first ${r.players} players today.`;
}

/** The bucket (one per kilometre, the last is 6 km and more) a distance falls in. */
export const bucketOf = (distance: number): number => Math.max(0, Math.min(6, Math.floor(distance / 1000)));

export async function submitScore(
  day: number,
  distance: number,
  score: number,
  {url, key}: Backend = backend(),
  fetchFn: typeof fetch = fetch,
  store: Store | null = defaultStore(),
): Promise<Ranking | null> {
  if (!url || !key) return null;
  try {
    const token = await accessToken(url, key, fetchFn, store);
    if (!token) return null;
    const res = await fetchFn(`${url}/rest/v1/rpc/submit_score`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${token}`},
      body: JSON.stringify({p_day: day, p_distance: distance, p_score: score}),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok ? parseRanking(await res.json()) : null;
  } catch {
    return null;
  }
}
