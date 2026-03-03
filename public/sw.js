/**
 * Service Worker — Push notification handler
 * Handles push events and notification clicks
 */

const CACHE_NAME = 'renewal-reminder-v1';

// Install event — pre-cache app shell
self.addEventListener('install', (event) => {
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
        self.registration.showNotification(payload.title, options)
    );
});

/**
 * Notification click — open app and navigate
 */
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'dismiss') return;

    const targetUrl = event.notification.data?.url || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then((clientList) => {
                // Focus existing window if found
                for (const client of clientList) {
                    if (client.url.includes(self.location.origin)) {
                        client.focus();
                        client.navigate(targetUrl);
                        return;
                    }
                }
                // Open new window
                return clients.openWindow(targetUrl);
            })
    );
});
