// Cloudflare Pages Function for /api/live. Is Ayoub live on TikTok right now?
// TikTok refuses Cloudflare, so tools/tiktok-live on a home machine POSTs the
// answer here and visitors GET it.

/** SHA-256 of the sender's whole Authorization header. The key stays on that machine. */
const SENDER_HASH =
  'c8677be3fb3df4d4a9e9564347f879e1e8de9f8090a893f7a3f2d32d87b68aad';
const KEY = 'status';
/** With no news for this long, the answer is "unknown" again. */
const FORGET_SECONDS = 15 * 60;

export type LiveStatus =
  | { state: 'live'; title: string; startedAt: number | null }
  | { state: 'offline'; startedAt: number | null }
  | { state: 'unknown' };

interface Context {
  request: Request;
  env: {
    LIVE_STATUS?: {
      get(key: string, options: { cacheTtl: number }): Promise<string | null>;
      put(
        key: string,
        value: string,
        options: { expirationTtl: number }
      ): Promise<void>;
    };
  };
}

function parseStatus(body: unknown): LiveStatus | null {
  const { state, title, startedAt } = (body ?? {}) as Record<string, unknown>;
  const start = typeof startedAt === 'number' ? startedAt : null;
  if (state === 'live' && typeof title === 'string')
    return { state, title: title.slice(0, 200), startedAt: start };
  return state === 'offline' ? { state, startedAt: start } : null;
}

async function sha256(text: string) {
  const hash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text)
  );
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
}

export async function onRequestGet({ env }: Pick<Context, 'env'>) {
  let status: LiveStatus = { state: 'unknown' };
  try {
    const saved = await env.LIVE_STATUS?.get(KEY, { cacheTtl: 30 });
    if (saved) status = JSON.parse(saved);
  } catch {
    /* Storage is unavailable, so the answer stays unknown. */
  }
  return Response.json(status, {
    headers: {
      'Cache-Control': 'public, max-age=30',
      // public/_headers does not apply to Functions.
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}

export async function onRequestPost({ request, env }: Context) {
  const sender = request.headers.get('Authorization') ?? '';
  if ((await sha256(sender)) !== SENDER_HASH)
    return new Response(null, { status: 401 });
  const status = parseStatus(await request.json().catch(() => null));
  if (!status) return new Response(null, { status: 400 });
  if (!env.LIVE_STATUS) return new Response(null, { status: 503 });
  await env.LIVE_STATUS.put(KEY, JSON.stringify(status), {
    expirationTtl: FORGET_SECONDS,
  });
  return new Response(null, { status: 204 });
}
