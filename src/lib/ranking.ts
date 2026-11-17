// The daily ranking: after a daily trip the browser sends the distance once and gets back where it stands among the
// day's players. The browser signs in anonymously with Supabase (no name, no email), so the player id is issued by the
// server and cannot be made up per call. Only the score is sent, never a typed answer. Any failure (offline, no backend
// configured, anonymous sign-in switched off) gives null and the end screen simply shows no ranking.

import type {Store} from './settings';

export type Ranking = {players: number; beaten: number; distance: number; buckets: number[]};

export const MIN_PLAYERS = 5; // below this a percentage would mean nothing
const SESSION_KEY = 'midillion-session-v1';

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

type Session = {access: string; refresh: string; expires: number}; // expires: ms since 1970

function readSession(store: Store | null): Session | null {
  try {
    const s = JSON.parse(store?.getItem(SESSION_KEY) ?? 'null') as Partial<Session> | null;
    return s && typeof s.access === 'string' && typeof s.refresh === 'string' && typeof s.expires === 'number'
      ? {access: s.access, refresh: s.refresh, expires: s.expires}
      : null;
  } catch {
    return null;
  }
}

/** One Supabase Auth call; null when refused. Network failures throw, so a dropped connection never makes a new player. */
async function authCall(url: string, key: string, path: string, body: object, fetchFn: typeof fetch): Promise<Session | null> {
  const res = await fetchFn(`${url}/auth/v1/${path}`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', apikey: key},
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) return null;
  const d = (await res.json()) as {access_token?: unknown; refresh_token?: unknown; expires_in?: unknown};
  return typeof d.access_token === 'string' && typeof d.refresh_token === 'string' && typeof d.expires_in === 'number'
    ? {access: d.access_token, refresh: d.refresh_token, expires: Date.now() + d.expires_in * 1000}
    : null;
}

/** A valid access token: the saved one, a refreshed one, or a new anonymous sign-in. */
export async function accessToken(url: string, key: string, fetchFn: typeof fetch, store: Store | null): Promise<string | null> {
  const saved = readSession(store);
  if (saved && saved.expires - 60_000 > Date.now()) return saved.access;
  const next =
    (saved && (await authCall(url, key, 'token?grant_type=refresh_token', {refresh_token: saved.refresh}, fetchFn))) ||
    (await authCall(url, key, 'signup', {}, fetchFn));
  if (!next) return null;
  try {
    store?.setItem(SESSION_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked; the session then lasts only for this page.
  }
  return next.access;
}

type Backend = {url?: string; key?: string};
const backend = (): Backend => ({url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_ANON_KEY});

export async function submitScore(
  day: number,
  distance: number,
  score: number,
  {url, key}: Backend = backend(),
  fetchFn: typeof fetch = fetch,
  store: Store | null = typeof localStorage !== 'undefined' ? localStorage : null,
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
