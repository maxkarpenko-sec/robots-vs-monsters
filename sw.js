// Files of one version, all together, so that the game opens without the internet and never mixes two versions. Owner: release. web/make.mjs writes the version and the list.
'use strict';
const V = '1.3', C = 'rvm-' + V + '-332d06' /* also new when only the page around the game has changed */, FILES = ["g/1.3/game.js","g/1.3/fonts/sofia-sans-cyrillic-500-normal.woff2","g/1.3/fonts/sofia-sans-cyrillic-700-normal.woff2","g/1.3/fonts/sofia-sans-cyrillic-800-normal.woff2","g/1.3/fonts/sofia-sans-extra-condensed-cyrillic-700-normal.woff2","g/1.3/fonts/sofia-sans-extra-condensed-cyrillic-800-normal.woff2","g/1.3/fonts/sofia-sans-extra-condensed-cyrillic-900-normal.woff2","g/1.3/fonts/sofia-sans-extra-condensed-latin-700-normal.woff2","g/1.3/fonts/sofia-sans-extra-condensed-latin-800-normal.woff2","g/1.3/fonts/sofia-sans-extra-condensed-latin-900-normal.woff2","g/1.3/fonts/sofia-sans-latin-500-normal.woff2","g/1.3/fonts/sofia-sans-latin-700-normal.woff2","g/1.3/fonts/sofia-sans-latin-800-normal.woff2","g/1.3/index.html","icon-180.png","icon-192.png","icon-512.png","poster.jpg","manifest.webmanifest","index.html"], BASE = new URL('./', self.location.href);
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(C); // the files of the game have the version in their address and never change; the page around it does, so the network is asked again
  await Promise.all(FILES.map(async (f) => { const r = await fetch(new Request(new URL(f, BASE), { cache: f.startsWith('g/') ? 'default' : 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(new URL(f, BASE), r); }));
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('rvm-') && k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', (e) => { if (e.data === 'go') self.skipWaiting(); else if (e.data === 'version' && e.ports[0]) e.ports[0].postMessage(V); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== BASE.origin || !u.pathname.startsWith(BASE.pathname)) return;
  const f = u.pathname.slice(BASE.pathname.length) || 'index.html'; if (!FILES.includes(f)) return;
  e.respondWith((async () => (await (await caches.open(C)).match(new URL(f, BASE))) || fetch(e.request))());
});
