// Medjugorje 2017: service worker. I file del gioco si prendono dalla rete se c'è (cosi gli aggiornamenti arrivano subito)
// e dalla cache se non c'è; le librerie dal CDN restano in cache. Le città di Google, Cesium, meteo e PeerJS non passano da qui.
const CACHE = 'mj2017-v7';
const CORE = ['./', 'index.html', 'volante.html', 'neon.html', 'lugo.json', 'amici.json', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin === location.origin){ // rete prima, cache come riserva
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => /* no-cache: chiede sempre a GitHub se il file è cambiato, altrimenti il browser tiene la versione vecchia fino a 10 minuti */ { if (res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
  } else if (u.hostname === 'cdn.jsdelivr.net'){ // librerie con versione fissa: cache prima
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
  }
});
