const CACHE_NAME = 'ali-hub-shell-v4';
const APP_BASE_URL = new URL('./', self.registration.scope);
const APP_BASE_PATH = APP_BASE_URL.pathname;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.add(APP_BASE_URL.href);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith('ali-hub-shell-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(APP_BASE_PATH)
  ) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then(response => {
          if (response.ok) {
            caches.open(CACHE_NAME).then(cache =>
              cache.put(APP_BASE_URL.href, response.clone())
            );
          }
          return response;
        })
        .catch(async () => (await caches.match(APP_BASE_URL.href)) || Response.error())
    );
    return;
  }

  const isAppAsset =
    url.pathname.startsWith(`${APP_BASE_PATH}assets/`) ||
    /\\.(?:js|css|svg|png|jpg|jpeg|webp|woff2?)$/i.test(url.pathname);

  if (!isAppAsset) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        }
        return response;
      })
      .catch(async () => (await caches.match(request)) || Response.error())
  );
});
