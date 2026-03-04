/**
 * Notification fetcher — API calls for in-app notification center
 */

const API_BASE = '/api/notifications';

/**
 * Fetch notifications list + unread count
 * @param {number} [limit=50]
 * @returns {Promise<{ notifications: Array, unreadCount: number }>}
 */
export async function fetchNotifications(limit = 50) {
    const res = await fetch(`${API_BASE}?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch notifications');
    return res.json();
}

/**
 * Fetch only the unread count (lightweight)
 * @returns {Promise<number>}
 */
export async function fetchUnreadCount() {
    try {
        const { unreadCount } = await fetchNotifications(1);
        return unreadCount || 0;
    } catch {
        return 0;
    }
}

/**
 * Mark a single notification as read
 * @param {string} id - Notification ID
 * @returns {Promise<void>}
 */
export async function markAsRead(id) {
    const res = await fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
    });
    if (!res.ok) throw new Error('Failed to mark notification as read');
}

/**
 * Mark all notifications as read
 * @returns {Promise<void>}
 */
export async function markAllAsRead() {
    const res = await fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
    });
    if (!res.ok) throw new Error('Failed to mark all as read');
}
