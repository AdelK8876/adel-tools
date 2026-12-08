// Service worker for Adel Flight-Tracking: makes the app installable and opens it offline.
// Pages: network first (always the latest version), cached copy when offline.
// Flight data (AeroDataBox) is never cached, so statuses are always live.
const CACHE = 'adel-flight-v1';
const CORE = ['./adel-flight-tracking.html', './flight-tracker.webmanifest',
  './icons/flight-192.png', './icons/flight-512.png', './icons/flight-apple-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('adel-flight-') && k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // API + fonts: straight to network
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true})
      .then(r => r || caches.match('./adel-flight-tracking.html')))
  );
});
