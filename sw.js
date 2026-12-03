const V = 'alerta-aprox-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(
    ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'].map(u => c.add(u).catch(() => {}))
  )));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const keep = (r, res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(k => k.put(r, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => keep(r, res)).catch(() => caches.match(r, { ignoreSearch: true })));
  } else if (u.host === 'cdn.jsdelivr.net' || u.host === 'storage.googleapis.com') {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => keep(r, res))));
  }
});
