importScripts('./offline-files.js');

const prefix = 'toolbox:' + self.registration.scope + ':';
const name = prefix + release;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache =>
    cache.addAll(files.map(file => new Request(new URL(file, self.registration.scope), { cache: 'reload' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== name)
    .map(key => caches.delete(key)))));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(serve(request));
});

async function serve(request) {
  const url = new URL(request.url);
  const cache = await caches.open(name);
  if (url.searchParams.has('v') && request.mode !== 'navigate') {
    const hit = await cache.match(request);
    if (hit) return hit;
  }
  // Prefer fresh HTML. Only fall back to the installed release when offline.
  try {
    return await fetch(request);
  } catch (error) {
    if (request.mode === 'navigate') {
      url.search = '';
      url.pathname = url.pathname.replace(/index\.html$/, '');
      if (!url.pathname.endsWith('/')) url.pathname += '/';
    }
    const hit = await cache.match(url.href);
    if (hit) return hit;
    throw error;
  }
}
