/**
 * Vercel Cron Job: /api/cron/check-renewals
 * Schedule: daily at 01:00 UTC (08:00 VN)
 *
 * Tasks:
 * 1. Check renewals ≤30 days and send notifications (Web Push + Telegram)
 * 2. Auto-purge trashed items older than 45 days
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import webpush from 'web-push';
import { sendTelegramMessage, buildRenewalMessage, buildRenewalButtons } from '../_lib/telegram.js';

const TRASH_GRACE_PERIOD_DAYS = 45;

/**
 * Reminder level definitions — matches src/reminder.js
 */
const LEVELS = [
    { level: 'overdue', maxDays: -1 },
    { level: '1day', maxDays: 1 },
    { level: '3days', maxDays: 3 },
    { level: '1week', maxDays: 7 },
    { level: '2weeks', maxDays: 14 },
    { level: '1month', maxDays: 30 },
];

/**
 * Calculate reminder level for a given number of days remaining
 * @param {number} days - Days until expiry
 * @returns {string} Level key
 */
function getLevel(days) {
    if (days < 0) return 'overdue';
    for (const l of LEVELS) {
        if (l.level !== 'overdue' && days <= l.maxDays) return l.level;
    }
    return 'safe';
}

/**
 * Push notification title by level
 */
const LEVEL_TITLES = {
    overdue: '⚠️ Quá hạn',
    '1day': '🔥 Còn 1 ngày',
    '3days': '⏰ Còn 3 ngày',
    '1week': '📢 Còn 1 tuần',
    '2weeks': '📋 Còn 2 tuần',
    '1month': '📅 Còn 1 tháng',
};

export default async function handler(req, res) {
    // Only allow GET (Vercel Cron uses GET)
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // SEC-02: Verify cron secret to prevent unauthorized access
    // Vercel Cron sends Authorization: Bearer <CRON_SECRET>
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
        const authHeader = req.headers.authorization;
        if (authHeader !== `Bearer ${cronSecret}`) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    }

    const results = {
        timestamp: new Date().toISOString(),
        notifications: { push: 0, telegram: 0, skipped: 0, error: null },
        purge: { purged: 0, error: null },
    };

    try {
        // === Send Renewal Notifications ===
        results.notifications = await sendRenewalNotifications();
    } catch (err) {
        console.error('[cron] Notification error:', err.message);
        results.notifications.error = err.message;
    }

    try {
        // === Auto-Purge Expired Trash ===
        results.purge = await purgeExpiredTrash();
    } catch (err) {
        console.error('[cron] Purge error:', err.message);
        results.purge.error = err.message;
    }

    return res.json(results);
}

/**
 * Check renewals ≤30 days, dedup, and send push + telegram notifications
 * @returns {{ push: number, telegram: number, skipped: number, error: string|null }}
 */
async function sendRenewalNotifications() {
    const result = { push: 0, telegram: 0, skipped: 0, error: null };

    // 1. Fetch renewals expiring within 30 days or overdue
    const { data: renewals, error: fetchErr } = await supabase
        .from('renewals')
        .select('id, name, type, customer, provider, expiry_date, cost')
        .eq('is_active', true)
        .is('deleted_at', null)
        .is('archived_at', null)
        .lte('expiry_date', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));

    if (fetchErr) {
        result.error = fetchErr.message;
        return result;
    }

    if (!renewals || renewals.length === 0) {
        console.log('[cron] No renewals need notification');
        return result;
    }

    // 2. Calculate level and days for each renewal
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const alertRenewals = renewals.map((r) => {
        const expiry = new Date(r.expiry_date);
        expiry.setHours(0, 0, 0, 0);
        const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
        const level = getLevel(days);
        return { ...r, days, level };
    }).filter((r) => r.level !== 'safe');

    if (alertRenewals.length === 0) {
        return result;
    }

    // 3. Dedup — check notification_log
    const { data: sentLogs } = await supabase
        .from('notification_log')
        .select('renewal_id, channel, level, sent_at')
        .in('renewal_id', alertRenewals.map((r) => r.id));

    const sentSet = new Set();
    const todayStr = today.toISOString().slice(0, 10);

    for (const log of (sentLogs || [])) {
        if (log.level === 'overdue') {
            // Overdue: allow resend if sent_at is different day
            const sentDay = new Date(log.sent_at).toISOString().slice(0, 10);
            if (sentDay === todayStr) {
                sentSet.add(`${log.renewal_id}:${log.channel}:${log.level}`);
            }
        } else {
            // Non-overdue: only send once per level
            sentSet.add(`${log.renewal_id}:${log.channel}:${log.level}`);
        }
    }

    // Filter out already-sent
    const toNotify = alertRenewals.filter((r) => {
        const pushKey = `${r.id}:webpush:${r.level}`;
        const teleKey = `${r.id}:telegram:${r.level}`;
        return !sentSet.has(pushKey) || !sentSet.has(teleKey);
    });

    if (toNotify.length === 0) {
        result.skipped = alertRenewals.length;
        console.log('[cron] All notifications already sent');
        return result;
    }

    // 4. Fetch settings
    const { data: settingsRows } = await supabase
        .from('settings')
        .select('key, value')
        .in('key', ['webpush', 'telegram']);

    const settings = {};
    for (const row of (settingsRows || [])) {
        settings[row.key] = row.value;
    }

    // 5. Send Web Push notifications
    if (settings.webpush?.enabled !== false) {
        try {
            result.push = await sendWebPushNotifications(toNotify, sentSet);
        } catch (err) {
            console.error('[cron] Web Push error:', err.message);
        }
    }

    // 6. Send Telegram notification
    if (settings.telegram?.enabled && settings.telegram?.bot_token && settings.telegram?.chat_id) {
        try {
            result.telegram = await sendTelegramNotification(
                toNotify,
                sentSet,
                settings.telegram.bot_token,
                settings.telegram.chat_id
            );
        } catch (err) {
            console.error('[cron] Telegram error:', err.message);
        }
    }

    result.skipped = alertRenewals.length - toNotify.length;
    return result;
}

/**
 * Send Web Push notifications to all subscribers
 * @param {Array} renewals - Renewals to notify about
 * @param {Set} sentSet - Already sent notification keys
 * @returns {Promise<number>} Count of sent notifications
 */
async function sendWebPushNotifications(renewals, sentSet) {
    // Configure web-push
    const vapidPublic = process.env.VITE_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY;
    const vapidPrivate = process.env.VAPID_PRIVATE_KEY;

    if (!vapidPublic || !vapidPrivate) {
        console.warn('[cron] VAPID keys not configured, skipping Web Push');
        return 0;
    }

    webpush.setVapidDetails(
        process.env.VAPID_SUBJECT || 'mailto:admin@example.com',
        vapidPublic,
        vapidPrivate
    );

    // Fetch all push subscriptions
    const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('endpoint, keys_p256dh, keys_auth');

    if (!subscriptions || subscriptions.length === 0) {
        console.log('[cron] No push subscriptions found');
        return 0;
    }

    let sentCount = 0;
    const logsToInsert = [];

    for (const renewal of renewals) {
        const key = `${renewal.id}:webpush:${renewal.level}`;
        if (sentSet.has(key)) continue;

        const title = `${LEVEL_TITLES[renewal.level]} — ${renewal.name}`;
        const typeLabel = renewal.type.charAt(0).toUpperCase() + renewal.type.slice(1);
        let body = `${typeLabel}: ${renewal.name}`;
        if (renewal.customer) body += ` (KH: ${renewal.customer})`;

        const expiryStr = new Date(renewal.expiry_date).toLocaleDateString('vi-VN');
        if (renewal.level === 'overdue') {
            body += ` — Quá hạn ${Math.abs(renewal.days)} ngày!`;
        } else {
            body += ` — Hết hạn ${expiryStr}`;
        }

        const payload = JSON.stringify({
            title,
            body,
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
            tag: `renewal-${renewal.id}`,
            data: { url: `/renewal/${renewal.id}` },
        });

        // Send to all subscribers
        const sendPromises = subscriptions.map(async (sub) => {
            try {
                await webpush.sendNotification(
                    {
                        endpoint: sub.endpoint,
                        keys: {
                            p256dh: sub.keys_p256dh,
                            auth: sub.keys_auth,
                        },
                    },
                    payload
                );
                return true;
            } catch (err) {
                // Remove invalid subscriptions (410 Gone, 404)
                if (err.statusCode === 410 || err.statusCode === 404) {
                    console.log('[cron] Removing expired subscription:', sub.endpoint.slice(0, 50));
                    await supabase
                        .from('push_subscriptions')
                        .delete()
                        .eq('endpoint', sub.endpoint);
                }
                return false;
            }
        });

        const results = await Promise.all(sendPromises);
        if (results.some(Boolean)) {
            sentCount++;
            logsToInsert.push({
                renewal_id: renewal.id,
                channel: 'webpush',
                level: renewal.level,
                is_read: false,
            });
        }
    }

    // Batch insert notification logs
    if (logsToInsert.length > 0) {
        await supabase.from('notification_log').insert(logsToInsert);
    }

    console.log(`[cron] Web Push: sent ${sentCount} notifications to ${subscriptions.length} subscribers`);
    return sentCount;
}

/**
 * Send Telegram notification (grouped message)
 * @param {Array} renewals - Renewals to notify about
 * @param {Set} sentSet - Already sent notification keys
 * @param {string} botToken
 * @param {string} chatId
 * @returns {Promise<number>} Count of notified renewals
 */
async function sendTelegramNotification(renewals, sentSet, botToken, chatId) {
    // Filter out already-sent telegram notifications
    const toSend = renewals.filter((r) => !sentSet.has(`${r.id}:telegram:${r.level}`));

    if (toSend.length === 0) return 0;

    // Derive app URL from Vercel env or settings
    const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const appUrl = vercelUrl ? `https://${vercelUrl}` : (process.env.APP_URL || '');

    // Build and send grouped message with deep links
    const message = buildRenewalMessage(toSend, appUrl);
    const buttons = buildRenewalButtons(toSend, appUrl);

    const options = {};
    if (buttons) {
        options.reply_markup = buttons;
    }

    await sendTelegramMessage(botToken, chatId, message, options);

    // Log all sent
    const logsToInsert = toSend.map((r) => ({
        renewal_id: r.id,
        channel: 'telegram',
        level: r.level,
        is_read: false,
    }));

    if (logsToInsert.length > 0) {
        await supabase.from('notification_log').insert(logsToInsert);
    }

    console.log(`[cron] Telegram: sent grouped message with ${toSend.length} items`);
    return toSend.length;
}

/**
 * Hard delete all trashed renewals older than TRASH_GRACE_PERIOD_DAYS
 * @returns {{ purged: number, error: string|null }}
 */
async function purgeExpiredTrash() {
    const cutoffDate = new Date(Date.now() - TRASH_GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
        .from('renewals')
        .delete()
        .not('deleted_at', 'is', null)
        .lte('deleted_at', cutoffDate)
        .select('id');

    if (error) {
        console.error('[purgeExpiredTrash]', error.message);
        return { purged: 0, error: error.message };
    }

    const purgedCount = data?.length || 0;
    if (purgedCount > 0) {
        console.log(`[purgeExpiredTrash] Purged ${purgedCount} expired trashed items`);
    }

    // Clean old notification logs (>90 days)
    const logCutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from('notification_log').delete().lte('sent_at', logCutoff);

    return { purged: purgedCount, error: null };
}
