import {describe, expect, it} from 'vitest';
import {beatPercent, bucketOf, deviceId, parseRanking, rankLine, submitScore} from './ranking';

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
  it('keeps one device id and replaces a broken one', () => {
    const data = new Map<string, string>();
    const store = {getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v)};
    const id = deviceId(store);
    expect(deviceId(store)).toBe(id);
    data.set('midillion-device-v1', 'nonsense');
    expect(deviceId(store)).not.toBe('nonsense');
  });
  it('sends the score and survives every failure', async () => {
    const calls: {url: string; body: string}[] = [];
    const ok = (async (url: string, init: RequestInit) => {
      calls.push({url, body: String(init.body)});
      return new Response(JSON.stringify(r(3, 1)));
    }) as typeof fetch;
    expect(await submitScore(4, 4200, 420, {url: 'https://x.test', key: 'k'}, ok)).toEqual(r(3, 1));
    expect(calls[0]!.url).toBe('https://x.test/rest/v1/rpc/submit_score');
    expect(JSON.parse(calls[0]!.body)).toMatchObject({p_day: 4, p_distance: 4200, p_score: 420});
    expect(await submitScore(4, 4200, 420, {}, ok)).toBeNull();
    const down = (async () => { throw new Error('offline'); }) as typeof fetch;
    expect(await submitScore(4, 4200, 420, {url: 'https://x.test', key: 'k'}, down)).toBeNull();
    const refused = (async () => new Response('no', {status: 400})) as typeof fetch;
    expect(await submitScore(4, 4200, 420, {url: 'https://x.test', key: 'k'}, refused)).toBeNull();
  });
});
