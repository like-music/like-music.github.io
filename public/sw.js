const CACHE_NAME = 'like-music-cache-v4';

const PRECACHE_ASSETS = [
  '/likemusic-app/',
  '/likemusic-app/index.html',
  '/likemusic-app/manifest.json',
  '/likemusic-app/icon-192x192.png',
  '/likemusic-app/icon-512.png',
  '/likemusic-app/icon-512x512.png',
  '/likemusic-app/apple-touch-icon.png',
  '/likemusic-app/assets/aistudio/image_f5db220a_8a5e5301.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          fetch(url, { cache: 'no-cache' })
            .then((res) => (res.ok ? cache.put(url, res) : undefined))
            .catch(() => undefined)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.pathname.endsWith('/sw.js')) return;

  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFonts =
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com';

  if (!isSameOrigin && !isGoogleFonts) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/likemusic-app/index.html', clone));
          }
          return response;
        })
        .catch(async () => {
          const cached =
            (await caches.match('/likemusic-app/index.html')) ||
            (await caches.match('/likemusic-app/'));
          return cached || Response.error();
        })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (response && response.status === 200) {
          const contentType = response.headers.get('content-type') || '';
          const isScriptOrStyle =
            request.destination === 'script' || request.destination === 'style';
          if (!isScriptOrStyle || !contentType.includes('text/html')) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
        }
        return response;
      });
    })
  );
});
