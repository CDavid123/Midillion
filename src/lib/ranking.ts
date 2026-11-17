// The daily ranking: after a daily trip the browser sends the distance once and gets back where it stands among the
// day's players. Only a random device id and the score are sent, never a name or a typed answer. Any failure (offline,
// no backend configured) gives null and the end screen simply shows no ranking.

import type {Store} from './settings';

export type Ranking = {players: number; beaten: number; distance: number; buckets: number[]};

export const MIN_PLAYERS = 5; // below this a percentage would mean nothing
const DEVICE_KEY = 'midillion-device-v1';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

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

export function deviceId(store: Store | null = typeof localStorage !== 'undefined' ? localStorage : null): string {
  try {
    const saved = store?.getItem(DEVICE_KEY);
    if (saved && UUID.test(saved)) return saved;
  } catch {
    // Fall through to a fresh id.
  }
  const id = crypto.randomUUID();
  try {
    store?.setItem(DEVICE_KEY, id);
  } catch {
    // Storage can be blocked; the id then lasts only for this page.
  }
  return id;
}

type Backend = {url?: string; key?: string};
const backend = (): Backend => ({url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_ANON_KEY});

export async function submitScore(
  day: number,
  distance: number,
  score: number,
  {url, key}: Backend = backend(),
  fetchFn: typeof fetch = fetch,
): Promise<Ranking | null> {
  if (!url || !key) return null;
  try {
    const res = await fetchFn(`${url}/rest/v1/rpc/submit_score`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}`},
      body: JSON.stringify({p_day: day, p_device: deviceId(), p_distance: distance, p_score: score}),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok ? parseRanking(await res.json()) : null;
  } catch {
    return null;
  }
}
