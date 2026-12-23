import { STORAGE_KEYS, loadString, saveString } from './storage.js';

const SW_URL = './sw.js';
const SW_SCOPE = './';
const CACHE_PREFIX = 'calchrome-offline-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;

const EXTERNAL_CACHE_HOSTS = new Set([
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'esm.run',
  'cdn.jsdelivr.net',
  'esm.sh'
]);

export function isOfflineSupported() {
  return (
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    typeof caches !== 'undefined' &&
    typeof window !== 'undefined' &&
    window.isSecureContext
  );
}

export function getSavedOfflineEnabled() {
  return loadString(STORAGE_KEYS.offline, 'false') === 'true';
}

function saveOfflineEnabled(enabled) {
  saveString(STORAGE_KEYS.offline, enabled ? 'true' : 'false');
}

async function warmLoadedExternalResources() {
  if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') {
    return;
  }
  const cache = await caches.open(CACHE_NAME);
  const entries = performance.getEntriesByType('resource');
  const seen = new Set();

  const targets = [];
  for (const entry of entries) {
    if (!entry || typeof entry.name !== 'string' || seen.has(entry.name)) continue;
    try {
      const url = new URL(entry.name);
      if (EXTERNAL_CACHE_HOSTS.has(url.hostname)) {
        seen.add(entry.name);
        targets.push(entry.name);
      }
    } catch {
      // 無効な URL は無視
    }
  }

  await Promise.allSettled(
    targets.map(async (url) => {
      const existing = await cache.match(url);
      if (existing) return;
      const response = await fetch(url);
      if (response.ok || response.type === 'opaque') {
        await cache.put(url, response.clone());
      }
    })
  );
}

async function deleteOfflineCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((key) => key.startsWith(CACHE_PREFIX))
      .map((key) => caches.delete(key))
  );
}

async function getOurRegistration() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  const expectedScope = new URL(SW_SCOPE, window.location.href).href;
  return registrations.find((reg) => reg.scope === expectedScope) || null;
}

export async function enableOffline() {
  if (!isOfflineSupported()) {
    throw new Error('Offline mode is not supported in this environment.');
  }

  const registration = await navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE });
  const worker = registration.active || registration.waiting || registration.installing;
  if (worker) {
    worker.postMessage({ type: 'ENABLE_OFFLINE' });
  }

  await navigator.serviceWorker.ready;
  await warmLoadedExternalResources();
  saveOfflineEnabled(true);
  return true;
}

export async function disableOffline() {
  saveOfflineEnabled(false);
  if (!isOfflineSupported()) return false;

  const registration = await getOurRegistration();
  if (registration) {
    const worker = registration.active || registration.waiting || registration.installing;
    if (worker) {
      worker.postMessage({ type: 'DISABLE_OFFLINE' });
    }
    await registration.unregister();
  }
  await deleteOfflineCaches();
  return false;
}

export async function syncOfflineOnBoot() {
  if (!isOfflineSupported() || !getSavedOfflineEnabled()) return;
  try {
    await navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE });
  } catch {
    // 起動時の再登録失敗は無視
  }
}
