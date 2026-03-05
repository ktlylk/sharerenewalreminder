/**
 * Notification fetcher — API calls for in-app notification center
 * All calls include Authorization header for requireAuth middleware
 */
import { getAccessToken } from '../lib/authState.js';

const API_BASE = '/api/notifications';

/**
 * Get auth headers for API calls
 */
function authHeaders() {
    const token = getAccessToken();
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };
}

/**
 * Fetch notifications list + unread count
 * @param {number} [limit=50]
 * @returns {Promise<{ notifications: Array, unreadCount: number }>}
 */
export async function fetchNotifications(limit = 50) {
    const res = await fetch(`${API_BASE}?limit=${limit}`, {
        headers: authHeaders(),
    });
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
        headers: authHeaders(),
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
        headers: authHeaders(),
        body: JSON.stringify({ all: true }),
    });
    if (!res.ok) throw new Error('Failed to mark all as read');
}

/**
 * Dismiss (delete) a single notification
 * @param {string} id - Notification ID
 * @returns {Promise<void>}
 */
export async function dismissNotification(id) {
    const res = await fetch(API_BASE, {
        method: 'DELETE',
        headers: authHeaders(),
        body: JSON.stringify({ id }),
    });
    if (!res.ok) throw new Error('Failed to dismiss notification');
}

/**
 * Dismiss (delete) all notifications
 * @returns {Promise<void>}
 */
export async function dismissAllNotifications() {
    const res = await fetch(API_BASE, {
        method: 'DELETE',
        headers: authHeaders(),
        body: JSON.stringify({ all: true }),
    });
    if (!res.ok) throw new Error('Failed to dismiss all notifications');
}
