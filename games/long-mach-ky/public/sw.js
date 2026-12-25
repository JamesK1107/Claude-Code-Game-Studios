// Named files with a hash never change, so they come from the cache. Everything else asks the network first.
const C = 'lmk-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('lmk-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const fixed = /\.[0-9a-f]{8}\.webp$/.test(u.pathname) || /\/assets\/.+-[\w-]{8}\./.test(u.pathname);
  const net = () => fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(C).then((k) => k.put(e.request, c)); } return r; });
  e.respondWith(fixed ? caches.match(e.request).then((r) => r || net()) : net().catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined) || Response.error())));
});
