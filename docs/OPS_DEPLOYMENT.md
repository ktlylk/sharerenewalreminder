# OPS_DEPLOYMENT — Hướng dẫn Deploy

> Chi tiết đầy đủ: [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md)

## Checklist

- [ ] Tạo Supabase project (Singapore)
- [ ] Chạy schema SQL + migrations (`add_deleted_at.sql`, `add_push_rls.sql`)
- [ ] Generate VAPID keys
- [ ] Tạo Telegram Bot
- [ ] Push code lên GitHub
- [ ] Deploy lên Vercel (import project)
- [ ] Cấu hình env vars (Supabase Integration + manual)
- [ ] Test PWA install + notifications

## 1. Supabase

1. [supabase.com](https://supabase.com) → Sign up → New Project
2. Region: **Southeast Asia (Singapore)** ⬅️
3. Chờ ~2 phút → Settings → API:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`
4. SQL Editor → paste `supabase/schema.sql` → Run
5. Chạy migrations:
   - `supabase/migrations/add_deleted_at.sql`
   - `supabase/migrations/add_push_rls.sql`

## 2. VAPID Keys

```bash
npx web-push generate-vapid-keys
# → VITE_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
```

## 3. Telegram Bot

1. Telegram → @BotFather → `/newbot`
2. Đặt tên + username (kết thúc `bot`)
3. Copy Bot Token
4. Lấy Chat ID: gửi message cho bot → `https://api.telegram.org/bot<TOKEN>/getUpdates`
5. Nhập Bot Token + Chat ID vào Settings → Lưu

## 4. Vercel Deploy

1. Push code lên GitHub
2. [vercel.com](https://vercel.com) → Import → Framework: Vite
3. **Supabase Integration**: Vercel → Integrations → Supabase → Connect
4. Build: `npm run build`, Output: `dist`

## 5. Environment Variables (Vercel)

| Variable | Source | Scope |
|---|---|---|
| `SUPABASE_URL` | Supabase Integration (auto) | All |
| `SUPABASE_ANON_KEY` | Supabase Integration (auto) | All |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Integration (auto) | All |
| `VITE_SUPABASE_URL` | Alias → `SUPABASE_URL` | All |
| `VITE_SUPABASE_ANON_KEY` | Alias → `SUPABASE_ANON_KEY` | All |
| `SUPABASE_SERVICE_KEY` | Alias → `SUPABASE_SERVICE_ROLE_KEY` | All |
| `VITE_VAPID_PUBLIC_KEY` | Manual | All |
| `VAPID_PRIVATE_KEY` | Manual | All |
| `VAPID_SUBJECT` | Manual (`mailto:...`) | All |

> Telegram Bot Token + Chat ID lưu trong DB (settings table), không cần env var.

## 6. PWA Install

- **iOS**: Safari → URL app → Share → **Add to Home Screen** (iOS 16.4+ cho Push)
- **Android**: Chrome → Menu → **Add to Home Screen**

## Chi phí: $0/tháng

| Service | Cost |
|---|---|
| Vercel | $0 |
| Supabase | $0 |
| Telegram | $0 |
| Web Push | $0 |
