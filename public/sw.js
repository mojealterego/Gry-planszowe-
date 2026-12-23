const CACHE = 'boardverse-shell-v5';
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png', '/src/app.js', '/src/game-engine.js', '/src/storage.js', '/src/styles.css', '/src/audio.js', '/src/tournament.js', '/boardverse-world.webp', '/art-ludo.webp', '/art-snakes.webp', '/art-tictactoe.webp', '/art-checkers.webp', '/art-backgammon.webp', '/art-connect.webp', '/art-mancala.webp', '/art-dots.webp', '/art-chess.webp', '/art-reversi.webp', '/art-domino.webp', '/art-memory.webp'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const clone = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, clone));
    }
    return response;
  }).catch(() => request.mode === 'navigate' ? caches.match('/index.html') : new Response('Offline resource unavailable', { status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))));
});
