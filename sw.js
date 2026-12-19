// Cache only this app's own shell. Study records live in localStorage, not this cache.
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'hetta:' + SCOPE + ':';
const CACHE = CACHE_PREFIX + 'v1';
const SHELL = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png']
  .map(path => new URL(path,SCOPE).href);

self.addEventListener('install',event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});

self.addEventListener('activate',event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch',event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then(cache => cache.match(SHELL[1]))));
  } else if (SHELL.includes(request.url)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(request)).then(saved => saved || fetch(request)));
  }
});
