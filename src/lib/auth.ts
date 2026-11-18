// Accounts, with plain fetch to Supabase Auth (no client library). Every player has a session, anonymous at first (made
// when the first daily score is sent). "Sign in with Google" links Google to that same player, so its scores and a
// purchase keep one id; on a second device, where the Google account already belongs to a player, it signs in to that
// player instead. Every read is defensive; any failure gives null.

import type {Store} from './settings';

export type Session = {access: string; refresh: string; expires: number}; // expires: ms since 1970
export type Backend = {url?: string; key?: string};
export type Account = {id: string; email: string | null; anonymous: boolean};

export const SESSION_KEY = 'midillion-session-v1';
export const backend = (): Backend => ({url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_ANON_KEY});
export const defaultStore = (): Store | null => (typeof localStorage !== 'undefined' ? localStorage : null);
// Set just before this tab leaves for Google; tokens in the address are accepted only while it is set, so a link that
// carries someone else's tokens cannot sign a player into another account (login CSRF).
const PENDING_KEY = 'midillion-signin-pending';
const tabStore = (): Store | null => (typeof sessionStorage !== 'undefined' ? sessionStorage : null);

export function readSession(store: Store | null): Session | null {
  try {
    const s = JSON.parse(store?.getItem(SESSION_KEY) || 'null') as Partial<Session> | null;
    return s && typeof s.access === 'string' && typeof s.refresh === 'string' && typeof s.expires === 'number'
      ? {access: s.access, refresh: s.refresh, expires: s.expires}
      : null;
  } catch {
    return null;
  }
}

function saveSession(store: Store | null, s: Session | null): void {
  try {
    store?.setItem(SESSION_KEY, s ? JSON.stringify(s) : '');
  } catch {
    // Storage can be blocked; the session then lasts only for this page.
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

/** A valid access token: the saved one, a refreshed one, or (if `mayCreate`) a new anonymous player. */
export async function accessToken(url: string, key: string, fetchFn: typeof fetch, store: Store | null, mayCreate = true): Promise<string | null> {
  const saved = readSession(store);
  if (saved && saved.expires - 60_000 > Date.now()) return saved.access;
  const next =
    (saved && (await authCall(url, key, 'token?grant_type=refresh_token', {refresh_token: saved.refresh}, fetchFn))) ||
    (mayCreate ? await authCall(url, key, 'signup', {}, fetchFn) : null);
  if (next) saveSession(store, next);
  return next?.access ?? null;
}

/** Who the saved session belongs to, read from the token. Display only: the server checks the token on every call. */
export function accountOf(store: Store | null = defaultStore()): Account | null {
  const s = readSession(store);
  try {
    const part = s?.access.split('.')[1];
    if (!part) return null;
    const p = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))) as {sub?: unknown; email?: unknown; is_anonymous?: unknown};
    if (typeof p.sub !== 'string') return null;
    return {id: p.sub, email: typeof p.email === 'string' && p.email ? p.email : null, anonymous: p.is_anonymous === true};
  } catch {
    return null;
  }
}

/** Where "Sign in with Google" goes: linking to the current anonymous player if there is one, else a plain sign-in. */
export async function googleUrl(
  redirect: string,
  plain = false,
  {url, key}: Backend = backend(),
  fetchFn: typeof fetch = fetch,
  store = defaultStore(),
  pending = tabStore(),
): Promise<string | null> {
  if (!url || !key) return null;
  try {
    pending?.setItem(PENDING_KEY, '1');
  } catch {
    // No session storage: the return will be refused and the player stays as they were.
  }
  const to = encodeURIComponent(redirect);
  try {
    const token = plain ? null : await accessToken(url, key, fetchFn, store, false);
    if (token && accountOf(store)?.anonymous) {
      const res = await fetchFn(`${url}/auth/v1/user/identities/authorize?provider=google&redirect_to=${to}&skip_http_redirect=true`, {
        headers: {apikey: key, Authorization: `Bearer ${token}`},
        signal: AbortSignal.timeout(6000),
      });
      const d = res.ok ? ((await res.json()) as {url?: unknown}) : null;
      if (typeof d?.url === 'string' && d.url.startsWith('https://')) return d.url;
    }
  } catch {
    // Fall back to a plain sign-in.
  }
  return `${url}/auth/v1/authorize?provider=google&redirect_to=${to}`;
}

export type Return = 'signed-in' | 'exists' | 'failed';

/** Reads what Supabase put in the address after Google. 'exists': that Google account already has a player here. */
export function takeReturn(hash: string, store: Store | null = defaultStore(), pending = tabStore()): Return | null {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  if (!p.has('access_token') && !p.has('error')) return null;
  let started = false;
  try {
    started = pending?.getItem(PENDING_KEY) === '1';
    pending?.setItem(PENDING_KEY, '');
  } catch {
    // Treated as not started.
  }
  if (!started) return 'failed';
  const access = p.get('access_token');
  const refresh = p.get('refresh_token');
  const expiresIn = Number(p.get('expires_in'));
  if (access && refresh && expiresIn > 0) {
    saveSession(store, {access, refresh, expires: Date.now() + expiresIn * 1000});
    return 'signed-in';
  }
  if (p.get('error_code') === 'identity_already_exists') return 'exists';
  return p.has('error') ? 'failed' : null;
}

export const signOut = (store: Store | null = defaultStore()): void => saveSession(store, null);

async function call(path: string, init: RequestInit, {url, key}: Backend, fetchFn: typeof fetch, store: Store | null): Promise<Response | null> {
  if (!url || !key) return null;
  try {
    const token = await accessToken(url, key, fetchFn, store, false);
    if (!token) return null;
    return await fetchFn(`${url}${path}`, {
      ...init,
      headers: {'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${token}`},
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return null;
  }
}

/** Deletes the player, its scores and its purchase record on the server, then forgets the session. */
export async function deleteAccount(b: Backend = backend(), fetchFn: typeof fetch = fetch, store = defaultStore()): Promise<boolean> {
  const res = await call('/rest/v1/rpc/delete_me', {method: 'POST', body: '{}'}, b, fetchFn, store);
  if (!res?.ok) return false;
  signOut(store);
  return true;
}

/** Before switching to a Google account that already has a player: deletes this anonymous player and its scores, so
 *  the same person is not counted twice in a day's ranking (the end screen sends today's trip again as the Google
 *  player). Never touches a Google player. A failure is ignored: the switch goes ahead. */
export async function dropAnonymous(b: Backend = backend(), fetchFn: typeof fetch = fetch, store = defaultStore()): Promise<void> {
  if (accountOf(store)?.anonymous) await deleteAccount(b, fetchFn, store);
}

/** True when the signed-in player has bought Unlimited (the server only shows a player its own row). */
export async function hasUnlimited(b: Backend = backend(), fetchFn: typeof fetch = fetch, store = defaultStore()): Promise<boolean> {
  if (!accountOf(store) || accountOf(store)?.anonymous) return false;
  const res = await call('/rest/v1/entitlements?select=plan', {method: 'GET'}, b, fetchFn, store);
  try {
    const rows = res?.ok ? ((await res.json()) as unknown) : null;
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}

/** A Polar checkout page for the signed-in player, made by the `checkout` Edge Function. */
export async function checkoutUrl(b: Backend = backend(), fetchFn: typeof fetch = fetch, store = defaultStore()): Promise<string | null> {
  const res = await call('/functions/v1/checkout', {method: 'POST', body: '{}'}, b, fetchFn, store);
  try {
    const d = res?.ok ? ((await res.json()) as {url?: unknown}) : null;
    return typeof d?.url === 'string' && d.url.startsWith('https://') ? d.url : null;
  } catch {
    return null;
  }
}
