import {describe, expect, it} from 'vitest';
import {accessToken} from './auth';
import {beatPercent, bucketOf, parseRanking, rankLine, submitScore} from './ranking';

const r = (players: number, beaten: number) => ({players, beaten, distance: 4200, buckets: [0, 1, 0, 0, 1, 0, 1]});

describe('ranking', () => {
  it('reads a good answer and rejects a bad one', () => {
    expect(parseRanking(r(3, 1))).toEqual(r(3, 1));
    expect(parseRanking(null)).toBeNull();
    expect(parseRanking({...r(3, 1), buckets: [1, 2]})).toBeNull();
    expect(parseRanking({...r(3, 1), players: -1})).toBeNull();
    expect(parseRanking(r(3, 3))).toBeNull();
  });
  it('gives a percentage only with enough players', () => {
    expect(beatPercent(r(4, 3))).toBeNull();
    expect(beatPercent(r(5, 4))).toBe(100);
    expect(beatPercent(r(201, 146))).toBe(73);
    expect(rankLine(r(201, 146))).toBe("Your trip beat 73% of today's 201 players.");
    expect(rankLine(r(1, 0))).toBe('You are the first player today.');
    expect(rankLine(r(3, 1))).toBe('You are one of the first 3 players today.');
  });
  it('puts a distance in its kilometre bucket', () => {
    expect([0, 999, 1000, 6999, 7000].map(bucketOf)).toEqual([0, 0, 1, 6, 6]);
  });
  it('signs in once, reuses the session, refreshes it when old', async () => {
    const data = new Map<string, string>();
    const store = {getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v)};
    const paths: string[] = [];
    let n = 0;
    const auth = (async (url: string) => {
      paths.push(url.replace('https://x.test/auth/v1/', ''));
      n += 1;
      return new Response(JSON.stringify({access_token: `a${n}`, refresh_token: `r${n}`, expires_in: 3600}));
    }) as typeof fetch;
    expect(await accessToken('https://x.test', 'k', auth, store)).toBe('a1');
    expect(await accessToken('https://x.test', 'k', auth, store)).toBe('a1');
    expect(paths).toEqual(['signup']);
    data.set('midillion-session-v1', JSON.stringify({access: 'a1', refresh: 'r1', expires: 0}));
    expect(await accessToken('https://x.test', 'k', auth, store)).toBe('a2');
    expect(paths[1]).toBe('token?grant_type=refresh_token');
    data.set('midillion-session-v1', 'nonsense');
    expect(await accessToken('https://x.test', 'k', auth, store)).toBe('a3');
    expect(paths[2]).toBe('signup');
    const off = (async () => new Response('{"msg":"Anonymous sign-ins are disabled"}', {status: 422})) as typeof fetch;
    expect(await accessToken('https://x.test', 'k', off, null)).toBeNull();
  });
  it('sends the score with the token and survives every failure', async () => {
    const calls: {url: string; body: string; auth: string}[] = [];
    const ok = (async (url: string, init: RequestInit) => {
      calls.push({url, body: String(init.body), auth: String((init.headers as Record<string, string>).Authorization)});
      if (url.includes('/auth/v1/')) return new Response(JSON.stringify({access_token: 't', refresh_token: 'r', expires_in: 3600}));
      return new Response(JSON.stringify(r(3, 1)));
    }) as typeof fetch;
    expect(await submitScore(4, 4200, 420, {url: 'https://x.test', key: 'k'}, ok, null)).toEqual(r(3, 1));
    expect(calls[1]!.url).toBe('https://x.test/rest/v1/rpc/submit_score');
    expect(calls[1]!.auth).toBe('Bearer t');
    expect(JSON.parse(calls[1]!.body)).toEqual({p_day: 4, p_distance: 4200, p_score: 420});
    expect(await submitScore(4, 4200, 420, {}, ok, null)).toBeNull();
    const down = (async () => { throw new Error('offline'); }) as typeof fetch;
    expect(await submitScore(4, 4200, 420, {url: 'https://x.test', key: 'k'}, down, null)).toBeNull();
    const refused = (async () => new Response('no', {status: 400})) as typeof fetch;
    expect(await submitScore(4, 4200, 420, {url: 'https://x.test', key: 'k'}, refused, null)).toBeNull();
  });
});
