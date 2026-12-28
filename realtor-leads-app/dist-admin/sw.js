const CACHE_NAME = 'alias-leads-v2';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }
  const isNav = event.request.mode === 'navigate' || event.request.destination === 'document';
  event.respondWith(
    fetch(event.request, isNav ? { cache: 'no-store' } : undefined).catch(() =>
      caches.match(event.request)
    )
  );
});
