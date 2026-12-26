// Augmenter VERSION à chaque modification de l'appli : c'est ce qui déclenche la mise à jour sur le téléphone.
const VERSION = 'fonte-10';
const IMG = 'fonte-img-1'; // illustrations : gardées d'une version à l'autre
const IMAGES = ['exos/0004-a.svg', 'exos/0004-b.svg', 'exos/0018-a.svg', 'exos/0018-b.svg', 'exos/0021-a.svg', 'exos/0021-b.svg', 'exos/0024-a.svg', 'exos/0024-b.svg', 'exos/0025-a.svg', 'exos/0025-b.svg', 'exos/0028-a.svg', 'exos/0028-b.svg', 'exos/0032-a.svg', 'exos/0032-b.svg', 'exos/0042-a.svg', 'exos/0042-b.svg', 'exos/0043-a.svg', 'exos/0043-b.svg', 'exos/0048-a.svg', 'exos/0048-b.svg', 'exos/0054-a.svg', 'exos/0054-b.svg', 'exos/0055-a.svg', 'exos/0055-b.svg', 'exos/0061-a.svg', 'exos/0061-b.svg', 'exos/0066-a.svg', 'exos/0066-b.svg', 'exos/0077-a.svg', 'exos/0077-b.svg', 'exos/0087-a.svg', 'exos/0087-b.svg', 'exos/0095-a.svg', 'exos/0095-b.svg', 'exos/0099-a.svg', 'exos/0099-b.svg', 'exos/0103-a.svg', 'exos/0103-b.svg', 'exos/0105-a.svg', 'exos/0105-b.svg', 'exos/0109-a.svg', 'exos/0109-b.svg', 'exos/0113-a.svg', 'exos/0113-b.svg', 'exos/0115-a.svg', 'exos/0115-b.svg', 'exos/0117-a.svg', 'exos/0117-b.svg', 'exos/0118-a.svg', 'exos/0118-b.svg', 'exos/0122-a.svg', 'exos/0122-b.svg', 'exos/0123-a.svg', 'exos/0123-b.svg', 'exos/0127-a.svg', 'exos/0127-b.svg', 'exos/0130-a.svg', 'exos/0130-b.svg', 'exos/0137-a.svg', 'exos/0137-b.svg', 'exos/0142-a.svg', 'exos/0142-b.svg', 'exos/0156-a.svg', 'exos/0156-b.svg', 'exos/0157-a.svg', 'exos/0157-b.svg', 'exos/0183-a.svg', 'exos/0183-b.svg', 'exos/0205-a.svg', 'exos/0205-b.svg', 'exos/0211-a.svg', 'exos/0211-b.svg', 'exos/0224-a.svg', 'exos/0224-b.svg', 'exos/0227-a.svg', 'exos/0227-b.svg', 'exos/0279-a.svg', 'exos/0279-b.svg', 'exos/0282-a.svg', 'exos/0282-b.svg', 'exos/0288-a.svg', 'exos/0288-b.svg', 'exos/0291-a.svg', 'exos/0291-b.svg', 'exos/w567-a.png', 'exos/w567-b.png'];
const FILES = ['./', 'index.html', 'style.css', 'coach.js', 'app.js', 'manifest.webmanifest', 'icons/180.png', 'icons/192.png', 'icons/512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => caches.open(IMG))
    .then(c => Promise.allSettled(IMAGES.map(async f => await c.match(f) || c.add(f))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('fonte-') && k !== VERSION && k !== IMG).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(hit => hit || caches.open(IMG).then(c => c.match(e.request)))
    .then(hit => hit || fetch(e.request)));
});
