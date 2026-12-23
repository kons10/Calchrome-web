const CACHE_PREFIX = 'calchrome-offline-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;

const CORE_ASSETS = [
  './',
  './index.html',
  './styles/tokens.css',
  './styles/app.css',
  './src/main.js',
  './src/core/math.js',
  './src/core/storage.js',
  './src/core/i18n.js',
  './src/core/i18n/ja.js',
  './src/core/i18n/en.js',
  './src/core/i18n/zh-CN.js',
  './src/core/i18n/zh-TW.js',
  './src/core/i18n/ko.js',
  './src/core/currency.js',
  './src/core/offline.js',
  './src/modes/standard.js',
  './src/modes/converter.js',
  './src/modes/settings.js',
  './src/ui/history-panel.js'
];

const EXTERNAL_CACHE_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'esm.run',
  'cdn.jsdelivr.net',
  'esm.sh'
]);

const NETWORK_ONLY_HOSTS = new Set([
  'api.frankfurter.dev'
]);

async function precacheCoreAssets() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(
    CORE_ASSETS.map(async (asset) => {
      const url = new URL(asset, self.registration.scope).href;
      const response = await fetch(url, { cache: 'reload' });
      if (response.ok) {
        await cache.put(url, response.clone());
      }
    })
  );
}

async function clearOfflineCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((key) => key.startsWith(CACHE_PREFIX))
      .map((key) => caches.delete(key))
  );
}

async function cacheIfAllowed(url, response) {
  if (!response || (!response.ok && response.type !== 'opaque')) return;
  const cache = await caches.open(CACHE_NAME);
  await cache.put(url, response.clone());
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheCoreAssets().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'ENABLE_OFFLINE') {
    event.waitUntil(precacheCoreAssets());
  } else if (data.type === 'DISABLE_OFFLINE') {
    event.waitUntil(clearOfflineCaches());
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (NETWORK_ONLY_HOSTS.has(url.hostname)) return;

  const isSameOrigin = url.origin === self.location.origin;
  const isAllowedExternal = EXTERNAL_CACHE_HOSTS.has(url.hostname);

  if (request.mode === 'navigate' && isSameOrigin) {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          await cacheIfAllowed(request, response);
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match(request)) ||
            (await cache.match(new URL('./index.html', self.registration.scope).href)) ||
            (await cache.match(new URL('./', self.registration.scope).href))
          );
        })
    );
    return;
  }

  if (isAllowedExternal) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        await cacheIfAllowed(request, response);
        return response;
      })
    );
    return;
  }

  if (isSameOrigin) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        const fetchPromise = fetch(request)
          .then(async (response) => {
            await cacheIfAllowed(request, response);
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(fetchPromise);
          return cached;
        }
        const networkResponse = await fetchPromise;
        return networkResponse || Response.error();
      })
    );
  }
});
