// Temporary diagnosis; removed in the next commit.
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36';
const API =
  'https://www.tiktok.com/api-live/user/room/?aid=1988&uniqueId=ayoubabedrabbo&sourceType=54';
const cached = {
  cf: {
    cacheEverything: true,
    cacheTtlByStatus: { '200-299': 60, '300-599': 0 },
  },
};
const tries: Record<string, [string, object]> = {
  asShipped: [API, { headers: { 'User-Agent': 'Mozilla/5.0' }, ...cached }],
  plainUa: [API, { headers: { 'User-Agent': 'Mozilla/5.0' } }],
  chromeUa: [API, { headers: { 'User-Agent': UA } }],
  chromeCached: [API, { headers: { 'User-Agent': UA }, ...cached }],
  noUa: [API, {}],
  page: [
    'https://www.tiktok.com/@ayoubabedrabbo/live',
    { headers: { 'User-Agent': UA } },
  ],
};
export async function onRequestGet() {
  const rows = await Promise.all(
    Object.entries(tries).map(async ([name, [url, init]]) => {
      const start = Date.now();
      try {
        const r = await fetch(url, {
          ...init,
          signal: AbortSignal.timeout(8000),
        } as RequestInit);
        const text = await r.text();
        return {
          name,
          http: r.status,
          ms: Date.now() - start,
          size: text.length,
          status: text.match(/"status":\d+/g)?.slice(0, 4),
          head: text.slice(0, 120),
        };
      } catch (error) {
        return { name, ms: Date.now() - start, error: String(error) };
      }
    })
  );
  return Response.json(rows);
}
