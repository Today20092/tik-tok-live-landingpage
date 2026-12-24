// Cloudflare Pages Function: GET /api/live. Is Ayoub live on TikTok right now?
// shortcut: TikTok has no official live-status API; this is the endpoint its own
// site uses. If it changes, the answer becomes "unknown" and the site says so.
const ROOM_URL =
  'https://www.tiktok.com/api-live/user/room/?aid=1988&uniqueId=ayoubabedrabbo&sourceType=54';
const CACHE_SECONDS = 60;

export type LiveStatus =
  | { state: 'live'; title: string; startedAt: number | null }
  | { state: 'offline'; startedAt: number | null }
  | { state: 'unknown' };

interface Room {
  data?: {
    user?: { status?: unknown };
    liveRoom?: { title?: unknown; startTime?: unknown };
  };
}

/** TikTok reports 2 while live and 4 after. Anything else is unknown, never a guess. */
export function parseRoom(body: unknown): LiveStatus {
  const data = (body as Room | null)?.data;
  const status = data?.user?.status;
  const start = data?.liveRoom?.startTime;
  const startedAt = typeof start === 'number' && start > 0 ? start : null;
  if (status === 2) {
    const title = data?.liveRoom?.title;
    return {
      state: 'live',
      title: typeof title === 'string' ? title.trim() : '',
      startedAt,
    };
  }
  return status === 4 ? { state: 'offline', startedAt } : { state: 'unknown' };
}

async function readStatus(): Promise<LiveStatus> {
  try {
    const response = await fetch(ROOM_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(4000),
      // Cloudflare-only option: visitors share one TikTok request per minute.
      cf: {
        cacheEverything: true,
        cacheTtlByStatus: { '200-299': CACHE_SECONDS, '300-599': 0 },
      },
    } as RequestInit);
    return response.ok
      ? parseRoom(await response.json())
      : { state: 'unknown' };
  } catch {
    return { state: 'unknown' };
  }
}

export async function onRequestGet() {
  return Response.json(await readStatus(), {
    headers: {
      'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
      // public/_headers does not apply to Functions.
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
