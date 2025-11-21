// server-side cache store
export const cache = new Map();
export const CACHE_TTL = 31536000;

// helper function to create and normalize keys for server cache
export function getCacheKey(prefix, params = {}) {
  return `${prefix}:${JSON.stringify(params)}`;
}

// helper function to get server cache only if the cache TTL hasn't elapsed
export function getFromCache(key) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

// set/change the server cache
export function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

// set headers for client side cache
export function setCacheHeaders(res, maxAge = 31536000) {
  res.set('Cache-Control', `public, max-age=${maxAge}`);
  res.set('ETag', `"${Date.now()}"`);
}

// function to clear all cache
export function clearCache() {
  cache.clear();
}