// Polar calls this after a payment or a refund. It checks Polar's signature (Standard Webhooks: HMAC-SHA256 over
// "id.timestamp.body"), then on a paid Unlimited order writes the player's entitlement and on a full refund removes it.
// Secrets: POLAR_WEBHOOK_SECRET (the whsec_ value from Polar), POLAR_PRODUCT_ID. SUPABASE_SERVICE_ROLE_KEY is built in.
// Deploy: supabase functions deploy polar-webhook --no-verify-jwt (Polar sends no Supabase token).

const enc = new TextEncoder();
const b64 = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)));

// Polar secrets made since 2026-09-08 are Standard Webhooks keys (base64 after whsec_); older ones are the UTF-8 bytes of
// the whole string. Try both, as Polar's own SDKs do.
function keys(secret: string): Uint8Array[] {
  const out = [enc.encode(secret)];
  try {
    out.unshift(Uint8Array.from(atob(secret.replace(/^whsec_/, '')), (c) => c.charCodeAt(0)));
  } catch {
    // Not base64: only the old form applies.
  }
  return out;
}

function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verified(req: Request, body: string): Promise<boolean> {
  const id = req.headers.get('webhook-id');
  const ts = req.headers.get('webhook-timestamp');
  const sigs = (req.headers.get('webhook-signature') ?? '').split(' ').map((s) => s.split(',')[1] ?? '');
  if (!id || !ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  for (const raw of keys(Deno.env.get('POLAR_WEBHOOK_SECRET') ?? '')) {
    const key = await crypto.subtle.importKey('raw', raw, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
    const want = b64(await crypto.subtle.sign('HMAC', key, enc.encode(`${id}.${ts}.${body}`)));
    if (sigs.some((s) => same(s, want))) return true;
  }
  return false;
}

const rest = (path: string, init: RequestInit) =>
  fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
  });

type Order = {id?: string; status?: string; product_id?: string; metadata?: {user_id?: string}; customer?: {external_id?: string}};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method', {status: 405});
  const body = await req.text();
  if (!(await verified(req, body))) return new Response('bad signature', {status: 401});

  const {type, data} = JSON.parse(body) as {type?: string; data?: Order};
  if (!data?.id || data.product_id !== Deno.env.get('POLAR_PRODUCT_ID')) return new Response('ignored');

  if (type === 'order.paid') {
    const userId = data.metadata?.user_id ?? data.customer?.external_id;
    if (!userId) return new Response('no player on order', {status: 400});
    const res = await rest('entitlements?on_conflict=user_id', {
      method: 'POST',
      body: JSON.stringify({user_id: userId, plan: 'unlimited', polar_order_id: data.id}),
    });
    if (!res.ok) return new Response(`write failed ${res.status}`, {status: 500}); // Polar retries
  } else if (type === 'order.refunded' && data.status === 'refunded') {
    const res = await rest(`entitlements?polar_order_id=eq.${encodeURIComponent(data.id)}`, {method: 'DELETE'});
    if (!res.ok) return new Response(`delete failed ${res.status}`, {status: 500});
  }
  return new Response('ok');
});
