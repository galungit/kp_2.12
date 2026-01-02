const CACHE_NAME = 'coffee-v2';
const DYNAMIC_CACHE = 'coffee-dynamic-v1';

const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './offline.html',
  './coffee.jpg',
  './api/menu.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k !== DYNAMIC_CACHE)
          .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', event => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;

  if (req.url.includes('/api/')) {
    event.respondWith(
      fetch(req)
        .then(res => {
          const clone = res.clone();
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(req, clone));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;

      return fetch(req)
        .then(res => {
          if (res && res.status === 200 && req.method === 'GET') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => {
          if (req.headers.get('accept') && req.headers.get('accept').includes('text/html')) {
            return caches.match('./offline.html');
          }
          return new Response('Офлайн, ресурс не доступний', {
            headers: { 'Content-Type': 'text/plain' }
          });
        });
    })
  );
});

self.addEventListener('sync', event => {
  if (event.tag === 'send-order') {
    event.waitUntil(
      fetch('./api/menu.json')
        .then(() => self.clients.matchAll())
        .then(clients => clients.forEach(c => c.postMessage('Замовлення відправлено!')))
        .catch(() => {})
    );
  }
});
