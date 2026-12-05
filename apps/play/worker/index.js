const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * Parent-curated list only. Never read a child-entered URL, search YouTube,
 * proxy media, or expose YouTube credentials in the client.
 * Set PLAY_YOUTUBE_VIDEOS to JSON: [{"id":"12345678901","title":"Video title"}].
 */
export function curatedVideos(raw) {
  if (typeof raw !== 'string') return [];
  let parsed;
  try { parsed = JSON.parse(raw); } catch { return []; }
  if (!Array.isArray(parsed)) return [];
  return parsed.slice(0, 20).flatMap(item => {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' ||
        !VIDEO_ID.test(item.id) || typeof item.title !== 'string') return [];
    const title = item.title.trim().slice(0, 80);
    return title ? [{ id: item.id, title }] : [];
  }).slice(0, 12);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/api/music') {
      return new Response(JSON.stringify({ videos: curatedVideos(env.PLAY_YOUTUBE_VIDEOS) }), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff'
        }
      });
    }
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
      });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response('Method not allowed', { status: 405 });
    return env.ASSETS.fetch(request);
  }
};
