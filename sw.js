const CACHE_NAME = 'task-log-static-v1';
const OFFLINE_URL = '/offline.html';
const STATIC_ASSETS = [
  '/index.html',
  '/offline.html',
  '/css/variables.css',
  '/css/global.css',
  '/css/dashboard.css',
  '/css/components.css',
  '/css/responsive.css',
  '/js/utils.js',
  '/js/data.js',
  '/js/lists.js',
  '/js/tasks.js',
  '/js/theme.js',
  '/js/app.js',
  '/js/auth.js',
  '/js/config.js',
  '/js/pwa.js',
  '/assets/logo/task-log-logo.svg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/icon-512-maskable.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  event.respondWith(caches.match(request).then(cached => {
    if (cached) return cached;
    return fetch(request).then(response => {
      if (response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    });
  }));
});
