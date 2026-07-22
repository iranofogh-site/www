// ─── Iran Ofogh Service Worker ────────────────────────────────
const CACHE_NAME = "iranofogh-v1"
const STATIC_CACHE = "iranofogh-static-v1"
const API_CACHE = "iranofogh-api-v1"

// Assets to pre-cache on install
const PRECACHE_URLS = [
  "/",
  "/products",
  "/blog",
  "/about",
  "/contact",
  "/manifest.json",
  "/offline",
]

// ─── Install ───────────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(PRECACHE_URLS)
    }),
  )
  self.skipWaiting()
})

// ─── Activate ──────────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.startsWith("iranofogh-") && name !== CACHE_NAME,
          )
          .map((name) => caches.delete(name)),
      )
    }),
  )
  self.clients.claim()
})

// ─── Network-first for HTML & navigation ───────────────────────
async function networkFirst(request) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    const cached = await caches.match(request)
    if (cached) return cached
    // If it's a navigation request, show offline page
    if (request.mode === "navigate") {
      return caches.match("/offline")
    }
    return new Response("Offline", { status: 503 })
  }
}

// ─── Cache-first for static assets ────────────────────────────
async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    return new Response("", { status: 408 })
  }
}

// ─── Stale-while-revalidate for API calls ──────────────────────
async function staleWhileRevalidate(request) {
  const cache = await caches.open(API_CACHE)
  const cached = await cache.match(request)
  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) {
      cache.put(request, response.clone())
    }
    return response
  })
  return cached || fetchPromise
}

// ─── Fetch handler ──────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== "GET") return

  // Skip non-origin requests
  if (url.origin !== self.location.origin) return

  // API requests → stale-while-revalidate
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(staleWhileRevalidate(request))
    return
  }

  // Static assets → cache-first
  if (
    url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|webp|svg|woff2?|ico|json)$/)
  ) {
    event.respondWith(cacheFirst(request))
    return
  }

  // Navigation & HTML → network-first
  event.respondWith(networkFirst(request))
})

// ─── Background Sync ───────────────────────────────────────────
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-orders") {
    event.waitUntil(syncOrders())
  }
})

async function syncOrders() {
  const db = await openDB()
  const pending = await db.getAll("pendingOrders")
  for (const order of pending) {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      })
      if (res.ok) {
        await db.delete("pendingOrders", order.id)
      }
    } catch {
      // Will retry on next sync
    }
  }
}

// ─── Push Notifications ────────────────────────────────────────
self.addEventListener("push", (event) => {
  if (!event.data) return

  try {
    const data = event.data.json()
    const options = {
      body: data.body || "",
      icon: "/icons/icon-192x192.svg",
      badge: "/icons/icon-192x192.svg",
      vibrate: [200, 100, 200],
      data: { url: data.url || "/" },
      actions: [
        { action: "view", title: "مشاهده" },
        { action: "close", title: "بستن" },
      ],
    }
    event.waitUntil(
      self.registration.showNotification(data.title || "ایران افق", options),
    )
  } catch {
    // Invalid push payload
  }
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  if (event.action === "close") return

  const url = event.notification.data?.url || "/"
  event.waitUntil(
    self.clients.openWindow(url),
  )
})

// ─── IndexedDB helper for offline orders ──────────────────────
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("IranOfoghOffline", 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore("pendingOrders", {
        keyPath: "id",
      })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
