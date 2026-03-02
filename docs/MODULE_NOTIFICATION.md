# MODULE_NOTIFICATION — Hệ thống thông báo

## Kênh thông báo

| Kênh | Phương thức | Yêu cầu |
|---|---|---|
| **Web Push** | Browser Push via VAPID | User cho phép, PWA installed |
| **Telegram** | Bot API message | Bot token + chat_id |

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
    participant U as User
    participant SW as Service Worker
    participant API as Vercel API
    participant DB as Supabase

    U->>U: Notification.requestPermission()
    U->>SW: SW register + pushManager.subscribe()
    SW-->>U: PushSubscription
    U->>API: POST /api/push/subscribe
    API->>DB: INSERT push_subscriptions
```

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

## Cron Config

```json
// vercel.json — 0 1 * * * = 1:00 UTC = 8:00 sáng VN (UTC+7)
{ "crons": [{ "path": "/api/cron/check-renewals", "schedule": "0 1 * * *" }] }
```
