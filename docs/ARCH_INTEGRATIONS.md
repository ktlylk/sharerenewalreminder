# ARCH_INTEGRATIONS — Tích hợp bên ngoài

## 1. Supabase (Database)

| Config | Value |
|---|---|
| Region | Singapore (ap-southeast-1) |
| Latency từ VN | ~20-50ms |
| Free tier | 500MB DB, 1GB storage, 50k MAU |
| Client lib | `@supabase/supabase-js` |

```js
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
```

> **Cold start**: Supabase pause free project sau 7 ngày inactive. Vercel Cron chạy hàng ngày sẽ giữ DB active.

---

## 2. Vercel (Hosting + API + Cron)

| Feature | Config |
|---|---|
| Framework | Vite |
| Build | `npm run build` → `dist/` |
| API Routes | `/api/*.js` → Serverless Functions |
| Cron | `vercel.json` → `0 1 * * *` (8h VN) |

```json
// vercel.json
{ "crons": [{ "path": "/api/cron/check-renewals", "schedule": "0 1 * * *" }] }
```

---

## 3. Web Push (VAPID)

| Item | Detail |
|---|---|
| Protocol | VAPID (Voluntary Application Server Identification) |
| Server lib | `web-push` npm |
| Browser API | Push API + Notification API + Service Worker |
| iOS support | ✅ iOS 16.4+ (PWA added to Home Screen) |

**Flow**: User cho phép → SW subscribe → save endpoint to DB → Cron gửi push

---

## 4. Telegram Bot

| Item | Detail |
|---|---|
| API | `https://api.telegram.org/bot<TOKEN>/sendMessage` |
| Setup | @BotFather → `/newbot` → lấy token |
| Chat ID | getUpdates API hoặc chat với bot |
| Format | Markdown (`parse_mode: 'Markdown'`) |
| Rate limit | 30 msg/giây (1 chat), 20 msg/phút (group) |

```js
await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id, text, parse_mode: 'Markdown' })
});
```
