const store = new Map();
const inFlight = new Map();

export const DEFAULT_TTL_MS = 60_000;

export function getCached(key, ttlMs = DEFAULT_TTL_MS) {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.ts > ttlMs) {
    return undefined;
  }
  return entry.data;
}

export function setCached(key, data) {
  store.set(key, { data, ts: Date.now() });
  return data;
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

export async function fetchWithCache(key, fetcher, { ttlMs = DEFAULT_TTL_MS, force = false } = {}) {
  if (!force) {
    const cached = getCached(key, ttlMs);
    if (cached !== undefined) return cached;
  }
  if (!force && inFlight.has(key)) {
    return inFlight.get(key);
  }
  const promise = Promise.resolve()
    .then(fetcher)
    .then((result) => {
      setCached(key, result);
      return result;
    })
    .finally(() => {
      inFlight.delete(key);
    });
  inFlight.set(key, promise);
  return promise;
}
