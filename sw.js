// Service worker: Generator SPT-SPPD tetap terbuka tanpa internet.
const VERSI = 'spt-sppd-2026.12.09-1809';
const INTI = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png'];
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI).then(() =>
    Promise.all(CDN.map(u => fetch(u, {mode: 'cors'}).then(r => r.ok && c.put(u, r)).catch(() => {}))))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // Halaman: ambil versi terbaru bila online, pakai cache bila offline.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url.split('#')[0].split('?')[0] + '?_=' + Date.now(), {cache: 'no-store'}).then(res => { const c = res.clone(); caches.open(VERSI).then(x => x.put('./index.html', c)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Penanda versi: selalu dari jaringan.
  if (r.url.indexOf('version.json') >= 0) return;
  // File lain (ikon, pembaca Excel): cache dulu, lalu jaringan.
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSI).then(x => x.put(r, c)); }
    return res;
  })));
});
