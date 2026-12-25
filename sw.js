// 페이지를 저장해 두지 않습니다(예전 화면이 남지 않게). 인터넷이 끊겼을 때 안내만 보여줍니다.
const CACHE = 'arvoel-offline-2';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/offline.html', '/logo-arv.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')));
  else if (url.origin === location.origin && url.pathname === '/logo-arv.png') e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
