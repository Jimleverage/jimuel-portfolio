// Keeps this site's own pages, styles, scripts, fonts and pictures in the browser after the first visit,
// so changing tabs doesn't wait for the network. The version changes with every build, which clears old copies.
const VERSION = 'jp-aea9eaac62';
const CORE = ["./","index.html","funnels.html","automations.html","experience.html","testimonials.html","css/site.css","js/site.js","js/board.js","favicon.svg","fonts/caveat-500.woff2","fonts/caveat-700.woff2","fonts/public-sans.woff2","fonts/anybody.woff2","img/cork.webp","img/funnels/nike-sm.webp","img/funnels/ulap-sm.webp","img/funnels/tina-sm.webp","img/funnels/tanaw-sm.webp","img/workflows/n8n-voice-receptionist.webp","img/workflows/make-real-estate.webp","img/propertycare/poster.webp"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // only this site's old copies: other sites on the same address keep theirs
    for (const k of await caches.keys()) if (k.startsWith('jp-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|mp3)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(r, { ignoreSearch: r.mode === 'navigate' });
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok && res.type === 'basic') e.waitUntil(cache.put(r, res.clone()).catch(() => {}));
    return res;
  })());
});
