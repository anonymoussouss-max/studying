// Keeps the desk opening without internet. The page checks for a new version first; the art rarely changes.
const CACHE = 'kaguya-desk-q7';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'].concat(["duo-pet.webp","iroha-desk.webp","iroha-idle.webp","iroha-stern.webp","iroha-stern2.webp","iroha-study.webp","kaguya-annoyed.webp","kaguya-idle.webp","kaguya-late.webp","kaguya-look.webp","kaguya-p-idle.webp","kaguya-p-look.webp","kaguya-p-talk.webp","quarters/room-plate.webp","quarters/destinations.webp","quarters/front-iroha-table.webp","quarters/front-rail.webp","quarters/iroha-desk.webp","quarters/kaguya-still.webp","quarters/serpent-obtained.webp","quarters/serpent-proven.webp"]);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
  // Force all clients to reload if they have old version
  self.clients.matchAll().then(clients => {
    clients.forEach(client => client.postMessage({ type: 'SW_UPDATED', version: CACHE }));
  });
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // the AI and sync always go straight to the backend
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // only the desk itself is stored as index.html; another page (the shared pavilion, Claire's desk) keeps its own entry
    const desk = !/\/(universe|claire)\.html$/.test(url.pathname), key = desk ? 'index.html' : e.request;
    // ask the server every time (a cheap check), so an update shows on the next reload instead of up to 10 minutes later
    // add cache-busting parameter to force fresh fetch
    const bustUrl = new URL(e.request.url);
    bustUrl.searchParams.set('_sw', CACHE);
    e.respondWith(fetch(bustUrl, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; }).catch(() => caches.match(key)));
    return;
  }
  // the question bank is cached the first time it's used
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request, /.(js|css)$/.test(url.pathname) ? { cache: 'no-cache' } : {}).then(r => { if (r.ok && url.pathname.endsWith('.json')) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
