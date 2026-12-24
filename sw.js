// Offline support: app files are cached on install.
// Pages: network first (always fresh when online), cache when offline.
// Other files (icons, fonts): cache first, refreshed in the background.
const C = 'breath-v17';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate'){
    e.respondWith(fetch(r).then(res => {
      const copy = res.clone(); caches.open(C).then(c => c.put('./', copy)); return res;
    }).catch(() => caches.match('./', {ignoreSearch: true}).then(m => m || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => {
      if (res.ok || res.type === 'opaque'){ const copy = res.clone(); caches.open(C).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
