const CACHE_NAME = 'quran-v2';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      ),
      self.clients.claim(),
    ])
  );
});

function isFixedAsset(urlString) {
  try {
    const parsed = new URL(urlString);
    return (
      parsed.hostname === 'raw.githubusercontent.com' ||
      parsed.hostname.includes('cdn.jsdelivr.net') ||
      urlString.includes('fawazahmed0')
    );
  } catch {
    return false;
  }
}

async function fetchAndCache(request) {
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;

  if (req.method !== 'GET') return;
  if (/everyayah|mp3quran/.test(req.url)) return;

  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') {
    return;
  }

  const fixed = isFixedAsset(req.url);

  event.respondWith(
    (async () => {
      try {
        if (fixed) {
          const cached = await caches.match(req);
          if (cached) return cached;
          return await fetchAndCache(req);
        }

        return await fetchAndCache(req);
      } catch {
        const fallback = await caches.match(req);
        if (fallback) return fallback;
        return new Response('Offline or resource unavailable', {
          status: 503,
          statusText: 'Service Unavailable',
        });
      }
    })()
  );
});
