

const CACHE_NAME = "azrovnebis-sivrce-v1"

const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/admin.html",
  "/style.css",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
]

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE)
    })
  )

  self.skipWaiting()
})

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key)
          }
        })
      )
    })
  )

  self.clients.claim()
})

self.addEventListener("fetch", event => {
  const request = event.request
  const url = new URL(request.url)

  if (request.method !== "GET") return

  if (url.origin !== self.location.origin) return

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone()

            caches.open(CACHE_NAME).then(cache => {
              cache.put(request, copy)
            })
          }

          return response
        })
        .catch(async () => {
          return await caches.match(request) ||
            await caches.match("/index.html")
        })
    )

    return
  }

  event.respondWith(
    caches.match(request).then(cachedResponse => {
      const networkRequest = fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone()

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy)
          })
        }

        return response
      })

      return cachedResponse || networkRequest
    })
  )
})
