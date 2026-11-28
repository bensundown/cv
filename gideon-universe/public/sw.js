// Offline support: app shell is cached so built-in activities keep working without a connection.
// API calls are never cached; attempts made offline are queued by the page and replayed later.
const CACHE = 'gu-shell-v2';
const SHELL = ['/', '/styles.css', '/icon.svg', '/manifest.webmanifest',
  '/js/app.js', '/js/api.js', '/js/ui.js', '/js/art.js', '/js/audio.js', '/js/i18n.js', '/js/mechanics.js', '/js/video.js', '/js/tutor.js', '/js/parent.js', '/js/local-backend.js', '/js/screens.js',
  '/shared/rng.js', '/shared/curriculum.js', '/shared/content.js', '/shared/items.js', '/shared/model.js', '/shared/planner.js', '/shared/explain.js', '/shared/videos.js', '/shared/offline.js', '/shared/tutor-local.js', '/shared/safety.js', '/shared/ai-shared.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // network first so updates arrive; fall back to cache when offline
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/'))));
});
