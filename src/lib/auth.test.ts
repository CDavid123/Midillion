import {describe, expect, it} from 'vitest';
import {accountOf, dropAnonymous, googleUrl, SESSION_KEY, signOut, takeReturn} from './auth';

const memory = () => {
  const data = new Map<string, string>();
  return {data, store: {getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v)}};
};
const jwt = (payload: object) => `h.${btoa(JSON.stringify(payload)).replace(/=+$/, '')}.s`;
const B = {url: 'https://x.test', key: 'k'};

describe('auth', () => {
  it('reads the player from the token and forgets it on sign-out', () => {
    const {store} = memory();
    expect(accountOf(store)).toBeNull();
    store.setItem(SESSION_KEY, JSON.stringify({access: jwt({sub: 'u1', email: 'a@b.c', is_anonymous: false}), refresh: 'r', expires: Date.now() + 1e6}));
    expect(accountOf(store)).toEqual({id: 'u1', email: 'a@b.c', anonymous: false});
    signOut(store);
    expect(accountOf(store)).toBeNull();
  });
  it('takes the tokens Supabase returns, and spots a Google account that already has a player', () => {
    const {store} = memory();
    const tab = memory().store;
    const started = () => tab.setItem('midillion-signin-pending', '1');
    const tokens = `#access_token=${jwt({sub: 'u2', is_anonymous: false})}&refresh_token=r&expires_in=3600`;
    expect(takeReturn('', store, tab)).toBeNull();
    // Tokens this tab did not ask for (a planted link) are refused.
    expect(takeReturn(tokens, store, tab)).toBe('failed');
    expect(accountOf(store)).toBeNull();
    started();
    expect(takeReturn('#error=server_error&error_code=identity_already_exists', store, tab)).toBe('exists');
    started();
    expect(takeReturn('#error=access_denied', store, tab)).toBe('failed');
    started();
    expect(takeReturn(tokens, store, tab)).toBe('signed-in');
    expect(accountOf(store)?.id).toBe('u2');
    expect(takeReturn(tokens, store, tab)).toBe('failed'); // the marker is single use
  });
  it('links Google to an anonymous player, else signs in plainly', async () => {
    const {store} = memory();
    const none = (async () => new Response('{}')) as typeof fetch;
    expect(await googleUrl('https://g.test/', false, B, none, store, null)).toBe('https://x.test/auth/v1/authorize?provider=google&redirect_to=https%3A%2F%2Fg.test%2F');
    store.setItem(SESSION_KEY, JSON.stringify({access: jwt({sub: 'u3', is_anonymous: true}), refresh: 'r', expires: Date.now() + 1e6}));
    const link = (async (url: string) => {
      expect(url).toContain('/auth/v1/user/identities/authorize?provider=google');
      return new Response(JSON.stringify({url: 'https://accounts.google.test/o'}));
    }) as typeof fetch;
    expect(await googleUrl('https://g.test/', false, B, link, store, null)).toBe('https://accounts.google.test/o');
    expect(await googleUrl('https://g.test/', true, B, link, store, null)).toContain('/auth/v1/authorize?provider=google');
    expect(await googleUrl('https://g.test/', false, {}, link, store, null)).toBeNull();
  });
  it('deletes only an anonymous player before switching to an existing Google player', async () => {
    const calls: string[] = [];
    const ok = (async (u: RequestInfo | URL) => (calls.push(String(u)), new Response('null'))) as typeof fetch;
    const session = (anonymous: boolean) => JSON.stringify({access: jwt({sub: 'u', is_anonymous: anonymous}), refresh: 'r', expires: Date.now() + 1e6});
    const google = memory();
    google.store.setItem(SESSION_KEY, session(false));
    await dropAnonymous(B, ok, google.store);
    expect(calls).toEqual([]);
    expect(accountOf(google.store)?.id).toBe('u');
    const anon = memory();
    anon.store.setItem(SESSION_KEY, session(true));
    await dropAnonymous(B, ok, anon.store);
    expect(calls).toEqual(['https://x.test/rest/v1/rpc/delete_me']);
    expect(accountOf(anon.store)).toBeNull();
  });
});
