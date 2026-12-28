// Speichert das ganze Spiel auf dem Gerät. VERSION und FILES setzt tools/make_app.py ein;
// eine neue Version wird im Hintergrund geladen und gilt ab dem nächsten Start.
const VERSION = '__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('halo-arrow-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) =>
    await cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) ?? fetch(e.request)));
});
