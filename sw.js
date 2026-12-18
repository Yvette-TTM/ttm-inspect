// 大統海運 上船檢查 App：離線快取（GitHub Pages 版）
// 有網路時先抓最新版（最多等 4 秒），抓不到就用手機裡的快取，所以離線也能開啟
const CACHE = 'ttm-inspect-202612181617';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const fromCache = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'));
  const net = fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(req, c)); }
    return r;
  });
  const timeout = new Promise((_, ng) => setTimeout(() => ng(new Error('timeout')), 4000));
  e.respondWith(Promise.race([net, timeout]).catch(() => fromCache().then(r => r || net)));
});
