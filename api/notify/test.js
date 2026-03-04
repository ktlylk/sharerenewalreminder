/**
 * API Route: /api/notify/test
 * Method: POST
 * Send test notification (Web Push + Telegram) for a single renewal
 * Body: { renewal: { id, name, type, customer, provider, expiry_date, cost } }
 */
import { createClient } from '@supabase/supabase-js';
import webpush from 'web-push';
import { sendTelegramMessage } from '../lib/telegram.js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'POST') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    try {
        const { renewal } = req.body;

        if (!renewal || !renewal.name) {
            return res.status(400).json({ data: null, error: 'Missing renewal data' });
        }

        // Derive app URL for deep links
        const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
        const appUrl = vercelUrl ? `https://${vercelUrl}` : (process.env.APP_URL || '');
        const detailUrl = renewal.id ? `${appUrl}/renewal/${renewal.id}` : appUrl;

        const results = { push: 0, telegram: 0, errors: [] };

        // === Web Push ===
        try {
            const pushCount = await sendTestWebPush(renewal, detailUrl);
            results.push = pushCount;
        } catch (err) {
            console.error('[notify/test] Web Push error:', err.message);
            results.errors.push(`Web Push: ${err.message}`);
        }

        // === Telegram ===
        try {
            const telegramOk = await sendTestTelegram(renewal, detailUrl, appUrl);
            results.telegram = telegramOk ? 1 : 0;
        } catch (err) {
            console.error('[notify/test] Telegram error:', err.message);
            results.errors.push(`Telegram: ${err.message}`);
        }

        return res.json({ data: results, error: null });
    } catch (err) {
        console.error('[notify/test]', err.message);
        return res.status(500).json({ data: null, error: err.message });
    }
}

/**
 * Send Web Push notification for a single renewal
 */
async function sendTestWebPush(renewal, detailUrl) {
    const vapidPublic = process.env.VITE_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY;
    const vapidPrivate = process.env.VAPID_PRIVATE_KEY;

    if (!vapidPublic || !vapidPrivate) {
        throw new Error('VAPID keys not configured');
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
        throw new Error('No push subscriptions found');
    }

    const typeLabel = renewal.type
        ? renewal.type.charAt(0).toUpperCase() + renewal.type.slice(1)
        : 'Service';

    // Calculate days until expiry
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const expiry = new Date(renewal.expiry_date); expiry.setHours(0, 0, 0, 0);
    const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    let title = `🔔 Test — ${renewal.name}`;
    let body = `${typeLabel}: ${renewal.name}`;
    if (renewal.customer) body += ` (KH: ${renewal.customer})`;

    const expiryStr = new Date(renewal.expiry_date).toLocaleDateString('vi-VN');
    if (days < 0) {
        body += ` — Quá hạn ${Math.abs(days)} ngày!`;
    } else {
        body += ` — Hết hạn ${expiryStr} (còn ${days} ngày)`;
    }

    const payload = JSON.stringify({
        title,
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: `test-renewal-${renewal.id || 'unknown'}`,
        data: { url: detailUrl },
    });

    let sentCount = 0;
    for (const sub of subscriptions) {
        try {
            await webpush.sendNotification(
                {
                    endpoint: sub.endpoint,
                    keys: { p256dh: sub.keys_p256dh, auth: sub.keys_auth },
                },
                payload
            );
            sentCount++;
        } catch (err) {
            if (err.statusCode === 410 || err.statusCode === 404) {
                await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
            }
        }
    }

    return sentCount;
}

/**
 * Send Telegram notification for a single renewal
 */
async function sendTestTelegram(renewal, detailUrl, appUrl) {
    // Fetch telegram settings from DB
    const { data: settingsRows } = await supabase
        .from('settings')
        .select('key, value')
        .eq('key', 'telegram');

    const telegramSettings = settingsRows?.[0]?.value;

    if (!telegramSettings?.enabled || !telegramSettings?.bot_token || !telegramSettings?.chat_id) {
        throw new Error('Telegram not configured or disabled');
    }

    const typeLabel = renewal.type
        ? renewal.type.charAt(0).toUpperCase() + renewal.type.slice(1)
        : 'Service';

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const expiry = new Date(renewal.expiry_date); expiry.setHours(0, 0, 0, 0);
    const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    const expiryStr = new Date(renewal.expiry_date).toLocaleDateString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
    });

    let statusText;
    if (days < 0) statusText = `⚠️ _Quá hạn ${Math.abs(days)} ngày!_`;
    else if (days <= 1) statusText = `🔥 _Còn ${days} ngày_`;
    else if (days <= 3) statusText = `⏰ _Còn ${days} ngày_`;
    else if (days <= 7) statusText = `📢 _Còn ${days} ngày_`;
    else statusText = `📅 _Còn ${days} ngày_`;

    let message = `🔔 *TEST THÔNG BÁO*\n\n`;
    message += `📌 *${renewal.name}* (${typeLabel})\n`;
    if (renewal.customer) message += `👤 KH: ${renewal.customer}\n`;
    if (renewal.provider) message += `🏢 NCC: ${renewal.provider}\n`;
    message += `📅 Hết hạn: ${expiryStr}\n`;
    message += `${statusText}\n`;

    if (renewal.cost > 0) {
        const costStr = new Intl.NumberFormat('vi-VN').format(renewal.cost);
        message += `💰 Chi phí: ${costStr}đ\n`;
    }

    // Deep link button
    const options = {};
    if (detailUrl && detailUrl.startsWith('https://')) {
        options.reply_markup = {
            inline_keyboard: [[{ text: '📋 Xem chi tiết', url: detailUrl }]],
        };
    }

    if (appUrl && appUrl.startsWith('https://')) {
        message += `\n🔗 [Mở Dashboard](${appUrl})`;
    }

    await sendTelegramMessage(telegramSettings.bot_token, telegramSettings.chat_id, message, options);
    return true;
}
