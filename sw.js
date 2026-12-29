
const name = 'fortillion-5c020ac37b6a-arcade-dee6739353-blox-124c6ef0e683-rock-230354ad4bab';
const routes = ["/","/kegillion/","/xmasillion/","/marvel-krillion/","/about/","/privacy/","/contact/","/terms/"];
const assets = ["/arcade/arcade.js","/arcade/arcade.css","/more-games.css","/assets/fortillion-answer-review.webp","/assets/fortillion-community-results.webp","/assets/fortillion-island-compass.webp","/assets/fortillion-kegillion-avery.webp","/assets/fortillion-kegillion-campus.webp","/assets/fortillion-kegillion-mia.webp","/assets/fortillion-marvel-answer-corrections.webp","/assets/fortillion-marvel-answer-sources.webp","/assets/fortillion-marvel-character-identities.webp","/assets/fortillion-marvel-city-night.webp","/assets/fortillion-marvel-clue-scope.webp","/assets/fortillion-marvel-favicon.png","/assets/fortillion-question-cards.webp","/assets/fortillion-xmasillion-cover.webp","/assets/fortillion-xmasillion-favicon.png","/assets/fortillion-xmasillion-greeting-card.webp","/assets/fortillion-xmasillion-station.webp","/assets/fortillion-xmasillion-village.webp","/assets/site.css?v=5c020ac37b6a","/assets/site.mjs?v=5c020ac37b6a","/manifest.webmanifest","/fortillion-logo.webp","/fortillion-favicon.ico","/fortillion-apple-touch.png","/fortillion-app-192.png","/fortillion-app-512.png","/fortillion-app-maskable-512.png"];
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