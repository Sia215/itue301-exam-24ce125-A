import NodeCache from 'node-cache';

// TTL = 300 seconds (5 minutes).
// After 5 minutes the entry expires automatically and the next request
// fetches fresh data from MongoDB.
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

const ALL_HUBS_KEY = 'hubs:all';
const OPERATIONAL_HUBS_KEY = 'hubs:operational';

export function getCachedHubs(operationalOnly) {
  const key = operationalOnly ? OPERATIONAL_HUBS_KEY : ALL_HUBS_KEY;
  return cache.get(key) ?? null;   // returns null on miss or expiry
}

export function setCachedHubs(operationalOnly, data) {
  const key = operationalOnly ? OPERATIONAL_HUBS_KEY : ALL_HUBS_KEY;
  cache.set(key, data);
}

// Call this whenever hub documents are created, updated or deleted
// so the next request always gets fresh data.
export function invalidateHubCache() {
  cache.del([ALL_HUBS_KEY, OPERATIONAL_HUBS_KEY]);
  console.log('[cache] Hub cache invalidated');
}

export default cache;
