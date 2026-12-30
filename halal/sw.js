// Setelah dibuka sekali, aplikasi berjalan tanpa internet. Isi mesin/ (pembaca tulisan, 17 MB) disimpan saat pertama
// dipakai dan tidak diunduh ulang saat aplikasi diperbarui. Naikkan APP bila berkas aplikasi berubah, MESIN bila mesin/ berubah.
const APP = 'halal-app-v1', MESIN = 'halal-mesin-v1';
const BERKAS = ['./', './index.html', './bahan.js', './baca.js', './ocr.js', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP)
  .then(c => c.addAll(BERKAS.map(f => new Request(f, { cache: 'no-cache' }))))   // GitHub Pages menyuruh browser menahan berkas lama 10 menit
  .then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('halal-') && k !== APP && k !== MESIN).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const mesin = url.pathname.includes('/mesin/');
  e.respondWith((async () => {
    const c = await caches.open(mesin ? MESIN : APP), ada = await c.match(e.request, { ignoreSearch: true });
    if (ada) return ada;
    const r = await fetch(e.request);
    if (mesin && r.ok) e.waitUntil(c.put(e.request, r.clone()));
    return r;
  })());
});
