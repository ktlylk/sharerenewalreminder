# OPS_DEPLOYMENT — Hướng dẫn Deploy

## Checklist

- [ ] Tạo Supabase project (Singapore)
- [ ] Chạy schema SQL
- [ ] Tạo Telegram Bot
- [ ] Generate VAPID keys
- [ ] Deploy lên Vercel
- [ ] Cấu hình env vars
- [ ] Test PWA install

## 1. Supabase

1. [supabase.com](https://supabase.com) → Sign up → New Project
2. Region: **Southeast Asia (Singapore)** ⬅️
3. Chờ ~2 phút → Settings → API:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`
4. SQL Editor → paste `supabase/schema.sql` → Run

## 2. Telegram Bot

1. Telegram → @BotFather → `/newbot`
2. Đặt tên + username (kết thúc `bot`)
3. Copy `TELEGRAM_BOT_TOKEN`
4. Gửi message cho bot → `https://api.telegram.org/bot<TOKEN>/getUpdates` → lấy `TELEGRAM_CHAT_ID`

## 3. VAPID Keys

```bash
npx web-push generate-vapid-keys
# → VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
```

## 4. Vercel

1. Push code lên GitHub
2. [vercel.com](https://vercel.com) → Import → Framework: Vite
3. Build: `npm run build`, Output: `dist`

## 5. Environment Variables (Vercel)

| Variable | Scope |
|---|---|
| `SUPABASE_URL` | All |
| `SUPABASE_ANON_KEY` | All |
| `SUPABASE_SERVICE_KEY` | All |
| `VAPID_PUBLIC_KEY` | All |
| `VAPID_PRIVATE_KEY` | All |
| `VAPID_EMAIL` | All |
| `TELEGRAM_BOT_TOKEN` | All |
| `TELEGRAM_CHAT_ID` | All |

## 6. PWA Install (iOS)

Safari → URL app → Share → **Add to Home Screen** → iOS 16.4+ cho Push

## Chi phí: $0/tháng

| Service | Cost |
|---|---|
| Vercel | $0 |
| Supabase | $0 |
| Telegram | $0 |
| Web Push | $0 |
