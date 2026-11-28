const VERSION = 'v1';
const CACHE = `calc-pwa-${VERSION}`;

const APP_SHELL = [
  '/', '/index.html',
  '/about', '/about.html',
  '/offline.html',
  '/css/style.css',
  '/js/app.js', '/js/register-sw.js', '/js/calc-core.js',
  '/manifest.json',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-180.png'
];

importScripts('/js/calc-core.js');

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === '/api/calc' || url.pathname.startsWith('/api/calc/')) {
    event.respondWith(calcHandler(event, url));
  } else if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(req).catch(() => json({ error: 'Нет сети: API недоступен офлайн' }, 503))
    );
  } else if (req.mode === 'navigate') {
    event.respondWith(networkFirstPage(event));
  } else {
    event.respondWith(cacheFirst(event));
  }
});

async function calcHandler(event, url) {
  try {
    return await fetch(event.request);
  } catch {
    const q = Object.fromEntries(url.searchParams.entries());
    if (url.pathname.startsWith('/api/calc/')) {
      q.op = decodeURIComponent(url.pathname.slice('/api/calc/'.length));
    }
    const answer = self.CalcCore.calculate(q);
    return json(answer, answer.error ? 400 : 200, { 'X-Source': 'offline' });
  }
}

async function networkFirstPage(event) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(event.request);
    if (res.ok) event.waitUntil(cache.put(event.request, res.clone()));
    return res;
  } catch {
    return (await cache.match(event.request, { ignoreSearch: true }))
        || (await cache.match('/offline.html'))
        || json({ error: 'offline' }, 503);
  }
}

async function cacheFirst(event) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(event.request);
  if (cached) return cached;
  try {
    const res = await fetch(event.request);
    if (res.ok) event.waitUntil(cache.put(event.request, res.clone()));
    return res;
  } catch {
    return new Response('Офлайн: ресурса нет в кэше', {
      status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra }
  });
}