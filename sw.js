
const name = 'fortillion-d14324a58403';
const routes = ["/","/kegillion/","/xmasillion/","/about/","/privacy/","/contact/","/terms/"];
const assets = ["/assets/fortillion-answer-review.webp","/assets/fortillion-community-results.webp","/assets/fortillion-island-compass.webp","/assets/fortillion-kegillion-avery.webp","/assets/fortillion-kegillion-campus.webp","/assets/fortillion-kegillion-mia.webp","/assets/fortillion-question-cards.webp","/assets/fortillion-xmasillion-cover.webp","/assets/fortillion-xmasillion-favicon.png","/assets/fortillion-xmasillion-greeting-card.webp","/assets/fortillion-xmasillion-station.webp","/assets/fortillion-xmasillion-village.webp","/assets/site.css?v=d14324a58403","/assets/site.mjs?v=d14324a58403","/manifest.webmanifest","/fortillion-logo.webp","/fortillion-favicon.ico","/fortillion-apple-touch.png","/fortillion-app-192.png","/fortillion-app-512.png","/fortillion-app-maskable-512.png"];
const offline = '/offline.html';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(name).then((cache) => cache.addAll([...routes, ...assets, offline])));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('fortillion-') && key !== name).map((key) => caches.delete(key))
  )));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(name);
      return (routes.includes(url.pathname) && await cache.match(url.pathname)) || await cache.match(offline);
    }));
  } else if (assets.includes(url.pathname + url.search)) {
    event.respondWith(caches.open(name).then(async (cache) => (await cache.match(request)) || fetch(request)));
  }
});