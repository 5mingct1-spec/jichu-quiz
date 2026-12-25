/* 離線使用：網頁先抓最新版，連不上網路時用手機裡存的版本；雲端紀錄不經過這裡 */
const C = 'jichu-v4', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'favicon-48.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jichu-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  const net = (page ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(key, k)); } return r; });
  const slow = new Promise((_, no) => setTimeout(no, 6000));
  e.respondWith(page ? Promise.race([net, slow]).catch(() => caches.match('./').then(r => r || net)) : caches.match(key).then(r => r || net));
});
