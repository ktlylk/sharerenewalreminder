# Notification System Rules

## Web Push (VAPID)

### Subscribe Flow

```js
// src/push.js
export async function subscribePush() {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });

    // Save to backend
    await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
    });

    return subscription;
}
```

### Send Push (Backend)

```js
// api/cron/check-renewals.js
import webPush from 'web-push';

webPush.setVapidDetails(
    `mailto:${process.env.VAPID_EMAIL}`,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

// Send to all subscribers
const { data: subs } = await supabase.from('push_subscriptions').select('*');
for (const sub of subs) {
    try {
        await webPush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.keys_p256dh, auth: sub.keys_auth } },
            JSON.stringify({ title, body, url: '/' })
        );
    } catch (err) {
        if (err.statusCode === 410) {
            // Subscription expired → remove
            await supabase.from('push_subscriptions').delete().eq('id', sub.id);
        }
    }
}
```

## Telegram Bot

```js
async function sendTelegram(token, chatId, message) {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'Markdown'
        })
    });
    return res.json();
}
```

## Dedup Logic

```js
// Check nếu đã gửi notification cho level này
async function shouldSend(renewalId, channel, level) {
    if (level === 'overdue') {
        // Overdue: cho phép gửi 1 lần/ngày
        const today = new Date().toISOString().split('T')[0];
        const { data } = await supabase
            .from('notification_log')
            .select('id')
            .eq('renewal_id', renewalId)
            .eq('channel', channel)
            .eq('level', 'overdue')
            .gte('sent_at', `${today}T00:00:00`);
        return !data?.length;
    }

    // Non-overdue: unique constraint xử lý
    const { data } = await supabase
        .from('notification_log')
        .select('id')
        .eq('renewal_id', renewalId)
        .eq('channel', channel)
        .eq('level', level);
    return !data?.length;
}
```

## Rules

| Rule | Mô tả |
|------|-------|
| Dual channel | Push + Telegram chạy song song, bật/tắt riêng |
| Dedup | Không gửi trùng (trừ overdue: 1/ngày) |
| Reset on renew | Xóa notification_log khi gia hạn |
| Expired subs | Xóa push subscription khi 410 Gone |
| Telegram format | Markdown, emoji theo level |
| Batch message | Gom tất cả alerts vào 1 message/ngày |
| Error tolerance | Lỗi 1 subscriber không block các subscriber khác |
| Cron time | 8h sáng VN (1:00 UTC) |
