// Makes a Polar checkout page for the signed-in Google player. The player id goes to Polar as the external customer id
// and in the metadata, so polar-webhook knows whom to unlock. Anonymous players are refused: a purchase must belong to
// an account that can be restored on another device.
// Secrets: POLAR_ACCESS_TOKEN, POLAR_PRODUCT_ID, POLAR_API (https://sandbox-api.polar.sh while testing), SITE_URL.
// Deploy: supabase functions deploy checkout --no-verify-jwt (the function checks the token itself).

const SITE = Deno.env.get('SITE_URL') ?? 'https://midillion.vercel.app';
const ALLOWED = new Set([SITE, 'http://localhost:5173']);

function headers(origin: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin && ALLOWED.has(origin) ? origin : SITE,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
    'Content-Type': 'application/json',
  };
}

Deno.serve(async (req) => {
  const h = headers(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: h});
  if (req.method !== 'POST') return new Response('{"error":"method"}', {status: 405, headers: h});

  const auth = req.headers.get('Authorization') ?? '';
  const who = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/user`, {
    headers: {apikey: Deno.env.get('SUPABASE_ANON_KEY') ?? '', Authorization: auth},
  });
  const user = who.ok ? ((await who.json()) as {id?: string; email?: string; is_anonymous?: boolean}) : null;
  if (!user?.id) return new Response('{"error":"not signed in"}', {status: 401, headers: h});
  if (user.is_anonymous) return new Response('{"error":"sign in with Google first"}', {status: 403, headers: h});

  const res = await fetch(`${Deno.env.get('POLAR_API') ?? 'https://sandbox-api.polar.sh'}/v1/checkouts/`, {
    method: 'POST',
    headers: {Authorization: `Bearer ${Deno.env.get('POLAR_ACCESS_TOKEN')}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      products: [Deno.env.get('POLAR_PRODUCT_ID')],
      external_customer_id: user.id,
      customer_email: user.email,
      metadata: {user_id: user.id},
      success_url: `${SITE}/?bought=1`,
    }),
  });
  if (!res.ok) {
    console.error('polar checkout failed', res.status, await res.text());
    return new Response('{"error":"checkout failed"}', {status: 502, headers: h});
  }
  const {url} = (await res.json()) as {url?: string};
  return new Response(JSON.stringify({url}), {headers: h});
});
