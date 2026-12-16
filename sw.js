// Keeps Word Pets working offline.
// Online: every file comes fresh from the server (bypassing the browser's
// own cache), so an update shows on the next launch and old and new files
// are never mixed. Offline: the copy saved last time is used.
// Change VERSION when you publish new files.
const VERSION = 'word-pets-14';
const FILES = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/art.js', 'js/items.js', 'js/seasons.js', 'js/store.js', 'js/sound.js', 'js/sync.js',
  'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch {
      const hit = await c.match(e.request, { ignoreSearch: true });
      return hit || Response.error();
    }
  }));
});
