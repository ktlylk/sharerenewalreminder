# MODULE_NOTIFICATION — Hệ thống thông báo

> Cập nhật: **03/03/2026** | Trạng thái: **✅ Hoàn tất**

## Kênh thông báo

| Kênh | Phương thức | Yêu cầu | Status |
|---|---|---|---|
| **Web Push** | Browser Push via VAPID | User cho phép, Tab mở | ✅ Hoạt động |
| **Telegram** | Bot API message | Bot token + chat_id | ✅ Hoạt động |

Cả 2 kênh **bật/tắt độc lập** trong Settings.

## Reminder Levels

```mermaid
graph LR
    A["> 30 ngày<br/>✅ safe"] --> B["≤ 30<br/>📅 1month"]
    B --> C["≤ 14<br/>📋 2weeks"]
    C --> D["≤ 7<br/>📢 1week"]
    D --> E["≤ 3<br/>⏰ 3days"]
    E --> F["≤ 1<br/>🔥 1day"]
    F --> G["< 0<br/>⚠️ overdue"]
```

| Level | Điều kiện | Màu | Gửi lặp? |
|---|---|---|---|
| `safe` | > 30 ngày | ⚪ `#9CA3AF` | Không |
| `1month` | ≤ 30 ngày | 🟢 `#22C55E` | 1 lần |
| `2weeks` | ≤ 14 ngày | 🔵 `#3B82F6` | 1 lần |
| `1week` | ≤ 7 ngày | 🟡 `#EAB308` | 1 lần |
| `3days` | ≤ 3 ngày | 🟠 `#F97316` | 1 lần |
| `1day` | ≤ 1 ngày | 🔴 `#EF4444` | 1 lần |
| `overdue` | < 0 ngày | 🔴 `#DC2626` | **Mỗi ngày** |

## Web Push Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant SW as Service Worker
    participant SB as Supabase

    U->>U: Notification.requestPermission()
    U->>SW: SW register + pushManager.subscribe(VAPID)
    SW-->>U: PushSubscription
    U->>SB: supabase.from('push_subscriptions').upsert()
    Note over U,SB: Lưu trực tiếp qua Supabase client<br/>(không qua API route)
```

> **Lưu ý**: Subscription lưu trực tiếp qua Supabase client (không qua `/api/push/subscribe`) vì Vercel serverless functions không tương thích với Vite dev server.

## Telegram Flow

```mermaid
sequenceDiagram
    participant U as User (Settings)
    participant TG as Telegram API
    participant SB as Supabase

    U->>TG: sendMessage (test)
    TG-->>U: ✅ ok
    U->>SB: updateSetting('telegram', config)
    Note over U,SB: Bot token + chat_id lưu trong settings table
```

> **Gửi thử**: Gọi trực tiếp Telegram API từ browser (không qua Vercel function).

## Telegram Message Template

```
🔔 *THÔNG BÁO GIA HẠN* — {date}

⚠️ *QUÁ HẠN:*
• `example.com` (Domain) — KH: Công ty ABC
  Hết hạn: 01/03/2026 — _Quá {N} ngày!_
  💰 Chi phí: 500,000đ

🔥 *CÒN 1 NGÀY:*
• `server01.vn` (Hosting) — KH: Công ty XYZ
  💰 Chi phí: 2,500,000đ

━━━━━━━━━━━━━━━
📋 *Tổng:* 3 mục | 💰 *Chi phí:* 3,300,000đ
```

## Dedup Logic

- **Unique constraint**: `notification_log(renewal_id, channel, level)` cho non-overdue
- **Overdue**: cho phép gửi mỗi ngày (check `sent_at` khác ngày)
- **Reset khi gia hạn**: `DELETE FROM notification_log WHERE renewal_id = $1`
- **Cleanup**: Cron tự dọn logs > 90 ngày

## Security

- **RLS**: `push_subscriptions` — anon: insert/delete, service_role: full access
- **VAPID Private Key**: chỉ server-side, không prefix `VITE_`
- **Telegram retry**: 1 retry + xử lý rate limit 429

## Dashboard Badge

- Nav item "Dashboard" hiển thị badge đỏ với số lượng renewals ≤ 30 ngày
- Query: `supabase.from('renewals').select('id', { count: 'exact', head: true }).eq('is_active', true).is('deleted_at', null).lte('expiry_date', cutoff30d)`
- Update khi app load

## Cron Config

```json
// vercel.json — 0 1 * * * = 1:00 UTC = 8:00 sáng VN (UTC+7)
{ "crons": [{ "path": "/api/cron/check-renewals", "schedule": "0 1 * * *" }] }
```

## Testing Scripts (Local Dev)

| Script | Mô tả |
|--------|-------|
| `node scripts/test-push.js` | Gửi 1 push notification test |
| `node scripts/test-cron.js` | Dry-run: xem renewals cần thông báo |
| `node scripts/test-cron.js --send` | Gửi thật: Push + Telegram |
| `node scripts/test-cron.js --push` | Chỉ gửi Push |
| `node scripts/test-cron.js --telegram` | Chỉ gửi Telegram |

## Files

| File | Mô tả |
|------|-------|
| `src/push.js` | Subscribe/unsubscribe, save to Supabase |
| `src/pages/settingsPage.js` | Push toggle + Telegram config UI logic |
| `src/views/settingsView.js` | Notification settings UI |
| `public/sw.js` | Service Worker push handler |
| `api/cron/check-renewals.js` | Cron: send Push + Telegram + purge |
| `api/lib/telegram.js` | Telegram Bot utility (retry, formatting) |
| `scripts/test-push.js` | Local push test |
| `scripts/test-cron.js` | Local cron simulation |
