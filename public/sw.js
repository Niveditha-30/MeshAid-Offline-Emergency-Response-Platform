const CACHE_NAME = 'meshaid-cache-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 512 512\'%3E%3Crect width=\'512\' height=\'512\' rx=\'100\' fill=\'%230f172a\'/%3E%3Cpath d=\'M256 90c-91.68 0-166 74.32-166 166s74.32 166 166 166 166-74.32 166-166S347.68 90 256 90zm60 181h-45v45c0 8.28-6.72 15-15 15s-15-6.72-15-15v-45h-45c-8.28 0-15-6.72-15-15s6.72-15 15-15h45v-45c0-8.28 6.72-15 15-15s15 6.72 15 15v45h45c8.28 0 15 6.72 15 15s-6.72 15-15 15z\' fill=\'%23ef4444\'/%3E%3C/svg%3E'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching App Shell');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event with custom strategy
self.addEventListener('fetch', (event) => {
  const reqUrl = new URL(event.request.url);

  // 1. Map Tiles (OpenStreetMap) - Cache First
  if (reqUrl.hostname.includes('tile.openstreetmap.org') || reqUrl.hostname.includes('unpkg.com')) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((networkResponse) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        }).catch(() => {
          // If offline and tile not cached, return empty placeholder or let map handle it
          return new Response('', { status: 404 });
        });
      })
    );
    return;
  }

  // 2. API Requests - Network First, fallback to cached response or IndexedDB
  if (reqUrl.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          // Cache successful GET API responses
          if (event.request.method === 'GET' && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Fallback to cache for GET, otherwise let client handle failed POSTs
          if (event.request.method === 'GET') {
            return caches.match(event.request).then((cachedResponse) => {
              if (cachedResponse) return cachedResponse;
              return new Response(JSON.stringify({ error: 'Offline, no cached data' }), {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
              });
            });
          }
          // Fail gracefully for non-GETs, the client will save to IndexedDB
          return new Response(JSON.stringify({ offline: true, error: 'Saved to local synchronization queue' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          });
        })
    );
    return;
  }

  // 3. App Shell & Static Assets - Cache first, fallback to network, fallback to /index.html for SPA routing
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request).then((networkResponse) => {
        // Caching newly requested resources dynamically if they are local assets
        if (networkResponse.status === 200 && (reqUrl.origin === self.location.origin)) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Fallback to index.html for SPA routing
        if (event.request.mode === 'navigate') {
          return caches.match('/');
        }
      });
    })
  );
});
