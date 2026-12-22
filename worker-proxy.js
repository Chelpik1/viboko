/**
 * Опциональный Cloudflare Worker прокси для API твоего VPS
 * Деплой: Workers & Pages -> Create Worker -> вставь этот код -> Deploy
 * Затем в config.js укажи URL воркера: window.C4EBU_API_BASE = 'https://твой-воркер.workers.dev';
 */
const UPSTREAM = 'https://film.komboko.fun';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const target = new URL(url.pathname + url.search, UPSTREAM);
    const headers = new Headers(request.headers);
    headers.delete('host');
    headers.set('x-forwarded-host', url.host);
    headers.set('x-forwarded-proto', 'https');

    const res = await fetch(target.toString(), {
      method: request.method,
      headers,
      redirect: 'follow',
    });

    const outHeaders = new Headers(res.headers);
    Object.entries(cors).forEach(([k, v]) => outHeaders.set(k, v));

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: outHeaders,
    });
  },
};
