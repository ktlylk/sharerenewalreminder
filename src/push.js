/**
 * Web Push subscription management
 * Handles subscribe/unsubscribe and permission checking
 * Uses Supabase client directly (same pattern as other fetchers)
 */
import { supabase } from './api.js';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

/**
 * Convert VAPID key from base64 string to Uint8Array
 * @param {string} base64String - Base64 URL-safe string
 * @returns {Uint8Array}
 */
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

/**
 * Check if push notifications are supported
 * @returns {boolean}
 */
export function isPushSupported() {
    return 'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window;
}

/**
 * Get current push notification status
 * @returns {Promise<'granted'|'denied'|'default'|'unsupported'>}
 */
export async function getPushStatus() {
    if (!isPushSupported()) return 'unsupported';
    return Notification.permission;
}

/**
 * Check if user is currently subscribed to push
 * @returns {Promise<boolean>}
 */
export async function isSubscribed() {
    if (!isPushSupported()) return false;

    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        return !!subscription;
    } catch {
        return false;
    }
}

/**
 * Subscribe to Web Push notifications
 * @returns {Promise<PushSubscription|null>}
 */
export async function subscribePush() {
    if (!isPushSupported()) {
        throw new Error('Push notifications không được hỗ trợ trên trình duyệt này');
    }

    if (!VAPID_PUBLIC_KEY) {
        throw new Error('VAPID key chưa được cấu hình');
    }

    // Request notification permission
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
        throw new Error('Bạn đã từ chối quyền thông báo. Vui lòng bật lại trong cài đặt trình duyệt.');
    }

    try {
        const registration = await navigator.serviceWorker.ready;

        // Check if already subscribed
        let subscription = await registration.pushManager.getSubscription();
        if (subscription) {
            // Ensure it's saved to DB
            await saveSubscriptionToDB(subscription);
            return subscription;
        }

        // Subscribe with VAPID key
        subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });

        // Save subscription to Supabase
        await saveSubscriptionToDB(subscription);

        return subscription;
    } catch (err) {
        console.error('[Push] Subscribe failed:', err);
        throw new Error('Không thể đăng ký push notification: ' + err.message);
    }
}

/**
 * Unsubscribe from Web Push notifications
 * @returns {Promise<boolean>}
 */
export async function unsubscribePush() {
    if (!isPushSupported()) return false;

    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if (subscription) {
            // Remove from DB first
            await deleteSubscriptionFromDB(subscription.endpoint);
            // Then unsubscribe locally
            await subscription.unsubscribe();
        }

        return true;
    } catch (err) {
        console.error('[Push] Unsubscribe failed:', err);
        throw new Error('Không thể hủy đăng ký: ' + err.message);
    }
}

/**
 * Save push subscription directly to Supabase
 * @param {PushSubscription} subscription
 */
async function saveSubscriptionToDB(subscription) {
    const body = subscription.toJSON();

    const { error } = await supabase
        .from('push_subscriptions')
        .upsert(
            {
                endpoint: body.endpoint,
                keys_p256dh: body.keys.p256dh,
                keys_auth: body.keys.auth,
            },
            { onConflict: 'endpoint' }
        );

    if (error) {
        console.error('[Push] Save to DB failed:', error);
        throw new Error('Không thể lưu subscription: ' + error.message);
    }

    console.log('[Push] Subscription saved to DB');
}

/**
 * Delete push subscription from Supabase
 * @param {string} endpoint
 */
async function deleteSubscriptionFromDB(endpoint) {
    const { error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('endpoint', endpoint);

    if (error) {
        console.warn('[Push] Failed to delete subscription from DB:', error);
    }
}
