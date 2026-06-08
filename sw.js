const CACHE_NAME = 'stil-krusevac-mvp-v2';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './manifest.json',
  './assets/icon.svg', './assets/salon-hero.jpg', './assets/salon-interior.jpg', './assets/salon-chairs.jpg'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('fetch', event => {
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
