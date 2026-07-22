// ─── In-Memory Cache (Redis removed) ──────────────────────────────
// Uses a simple in-memory LRU cache. No external Redis dependency.

import { LRUCache as LRU } from "lru-cache"

export interface CacheClient {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<"OK">
  setex(key: string, seconds: number, value: string): Promise<"OK">
  del(...keys: string[]): Promise<number>
  keys(pattern: string): Promise<string[]>
  ping(): Promise<string>
}

const store = new LRU<string, string>({ max: 500, ttl: 5 * 60 * 1000 })

const matcher = (pattern: string) => {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")
  return new RegExp(`^${escaped}$`)
}

const cache: CacheClient = {
  async get(key) {
    return store.get(key) ?? null
  },
  async set(key, value) {
    store.set(key, value)
    return "OK"
  },
  async setex(key, seconds, value) {
    store.set(key, value, { ttl: seconds * 1000 })
    return "OK"
  },
  async del(...keys) {
    let count = 0
    for (const key of keys) {
      if (store.delete(key)) count++
    }
    return count
  },
  async keys(pattern) {
    const re = matcher(pattern)
    return [...store.keys()].filter((key) => re.test(key))
  },
  async ping() {
    return "PONG"
  },
}

export { cache as redis }

// ─── Helper: cache wrapper ─────────────────────────────────────
export async function cacheGet<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlSeconds = 300,
): Promise<T> {
  try {
    const cached = await cache.get(key)
    if (cached) {
      return JSON.parse(cached) as T
    }
  } catch {
    // Cache miss or error, proceed to fetch
  }

  const data = await fetchFn()

  try {
    await cache.setex(key, ttlSeconds, JSON.stringify(data))
  } catch {
    // Non-critical: cache write failure
  }

  return data
}

export async function invalidateCache(pattern: string): Promise<void> {
  try {
    const keys = await cache.keys(pattern)
    if (keys.length > 0) {
      await cache.del(...keys)
    }
  } catch {
    // Non-critical
  }
}
