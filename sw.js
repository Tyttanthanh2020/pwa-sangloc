const CACHE_NAME = 'sangloc-tamthan-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  // nếu bạn host logo cục bộ, thêm:
  '/logo.png'
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => { if(k!==CACHE_NAME) return caches.delete(k); }))).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  // For navigation (HTML), prefer network with cache fallback
  if(req.mode === 'navigate' || (req.method === 'GET' && req.headers.get('accept')?.includes('text/html'))) {
    ev.respondWith(
      fetch(req).then(res => { caches.open(CACHE_NAME).then(cache => cache.put(req, res.clone())); return res; }).catch(()=> caches.match('/index.html'))
    );
    return;
  }

  // For other GET resources: cache first, fallback to network
  if(req.method === 'GET') {
    ev.respondWith(
      caches.match(req).then(cached => cached || fetch(req).then(res => { if(res && res.status===200) { caches.open(CACHE_NAME).then(cache=>cache.put(req, res.clone())); } return res; }).catch(()=>cached))
    );
  }
});
