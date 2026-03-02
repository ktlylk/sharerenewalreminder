# PWA & Service Worker Rules

## PWA Manifest

```json
// public/manifest.json
{
    "name": "Renewal Reminder",
    "short_name": "Renew",
    "description": "Quản lý gia hạn hosting, domain, SSL",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#0F172A",
    "theme_color": "#6366F1",
    "icons": [
        { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
        { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
    ]
}
```

## Service Worker Scope

```js
// public/sw.js — đặt ở root public/ để có scope toàn app

// Cache static assets
const CACHE_NAME = 'renewal-v1';
const STATIC_ASSETS = ['/', '/index.html', '/src/styles.css'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
    );
});

// Network-first for API, cache-first for static
self.addEventListener('fetch', (event) => {
    if (event.request.url.includes('/api/')) {
        event.respondWith(fetch(event.request)); // API: always network
    } else {
        event.respondWith(
            caches.match(event.request)
                .then(cached => cached || fetch(event.request))
        );
    }
});

// Handle push notification
self.addEventListener('push', (event) => {
    const data = event.data?.json() || {};
    event.waitUntil(
        self.registration.showNotification(data.title || 'Renewal Reminder', {
            body: data.body,
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
            data: { url: data.url || '/' }
        })
    );
});

// Click notification → open app
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(clients.openWindow(event.notification.data.url));
});
```

## Registration

```js
// src/main.js
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}
```

## Rules

| Rule | Mô tả |
|------|-------|
| SW ở root | `public/sw.js` để scope = toàn app |
| Cache strategy | Static: cache-first, API: network-only |
| Cache versioning | Tăng `CACHE_NAME` khi deploy mới |
| Push handler | Luôn trong SW, không ở main thread |
| Icons | 192px + 512px PNG, maskable |
| Display | `standalone` cho native-like experience |
| iOS | Meta tags: `apple-mobile-web-app-capable`, `apple-touch-icon` |
