/**
 * Service Worker — Push notification handler + Offline caching
 * Handles push events, notification clicks, and app shell caching
 */

const CACHE_NAME = 'renewal-reminder-v2';
const OFFLINE_URL = '/';

// Static assets to pre-cache (app shell)
const APP_SHELL = [
    '/',
    '/manifest.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/favicon.png',
];

// Install event — pre-cache app shell
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(APP_SHELL);
        })
    );
    self.skipWaiting();
});

// Activate event — clean old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

/**
 * Fetch event — Cache strategies
 * - API calls: Network-only (always fresh data)
 * - Static assets: Cache-first, fallback to network
 * - Navigation: Network-first, fallback to cached index.html
 */
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip API requests — always go to network
    if (url.pathname.startsWith('/api/')) return;

    // Skip Supabase / external requests
    if (url.origin !== self.location.origin) return;

    // Navigation requests — network-first, fallback to cache
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Cache the latest version
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, clone);
                    });
                    return response;
                })
                .catch(() => {
                    return caches.match(OFFLINE_URL) || caches.match('/');
                })
        );
        return;
    }

    // Static assets — cache-first, fallback to network
    event.respondWith(
        caches.match(request).then((cached) => {
            if (cached) return cached;

            return fetch(request).then((response) => {
                // Only cache successful responses
                if (!response || response.status !== 200) return response;

                // Cache static assets (fonts, icons, CSS, JS)
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(request, clone);
                });
                return response;
            });
        })
    );
});

/**
 * Push event — show notification
 * Payload format: { title, body, icon, badge, data: { url } }
 */
self.addEventListener('push', (event) => {
    let payload = {
        title: '🔔 Renewal Reminder',
        body: 'Bạn có dịch vụ sắp hết hạn!',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        data: { url: '/' },
    };

    try {
        if (event.data) {
            const data = event.data.json();
            payload = { ...payload, ...data };
        }
    } catch (e) {
        // Use default payload if parsing fails
        console.warn('[SW] Failed to parse push data:', e);
    }

    const options = {
        body: payload.body,
        icon: payload.icon || '/icons/icon-192.png',
        badge: payload.badge || '/icons/icon-192.png',
        vibrate: [200, 100, 200],
        tag: payload.tag || 'renewal-reminder',
        renotify: true,
        requireInteraction: true,
        data: payload.data || { url: '/' },
        actions: [
            { action: 'open', title: 'Xem chi tiết' },
            { action: 'dismiss', title: 'Bỏ qua' },
        ],
    };

    event.waitUntil(
        self.registration.showNotification(payload.title, options).then(() => {
            // Set app badge for platforms that support it (Windows/macOS/iOS)
            if ('setAppBadge' in navigator) {
                navigator.setAppBadge().catch(() => { });
            }
        })
    );
});

/**
 * Notification click — open app and navigate to the specific renewal
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'dismiss') return;

    const targetPath = event.notification.data?.url || '/';
    const targetUrl = new URL(targetPath, self.location.origin).href;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(async (clientList) => {
                // Try to find and focus an existing app window
                for (const client of clientList) {
                    if (client.url.startsWith(self.location.origin)) {
                        await client.focus();
                        // Use postMessage for SPA client-side navigation
                        // (client.navigate causes full page reload, breaking SPA routing)
                        client.postMessage({
                            type: 'NOTIFICATION_CLICK',
                            url: targetPath,
                        });
                        return;
                    }
                }
                // No existing window — open new one
                return clients.openWindow(targetUrl);
            })
    );
});
