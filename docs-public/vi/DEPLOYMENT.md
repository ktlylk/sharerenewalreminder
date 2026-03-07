# Hướng dẫn Deploy — Renewal Reminder

## Vercel + Supabase (Mặc định — $0/tháng)

### Bước 1: Thiết lập Supabase

1. Tạo project tại [supabase.com](https://supabase.com) — Region: **Singapore**
2. Vào **SQL Editor**, chạy file [`supabase/schema.sql`](../../supabase/schema.sql)
3. Copy **Project URL** và **Anon Key** từ **Settings > API**

### Bước 2: Tạo VAPID Keys

```bash
npx web-push generate-vapid-keys
# → VITE_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
```

### Bước 3: Thiết lập Telegram Bot (Tùy chọn)

1. Mở Telegram → @BotFather → `/newbot`
2. Copy Bot Token
3. Lấy Chat ID: gửi tin nhắn cho bot → `https://api.telegram.org/bot<TOKEN>/getUpdates`

### Bước 4: Deploy lên Vercel

1. Push code lên GitHub
2. Vào [vercel.com](https://vercel.com) → Import → Framework: **Vite**
3. Kết nối **Supabase Integration**: Vercel → Integrations → Supabase
4. Build command: `npm run build`, Output: `dist`

### Bước 5: Cấu hình Environment Variables

Cấu hình trong **Vercel → Settings → Environment Variables**:

| Biến | Nguồn | Phạm vi |
|------|-------|---------|
| `VITE_SUPABASE_URL` | Supabase Dashboard | Frontend + Build |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard | Frontend + Build |
| `SUPABASE_URL` | Supabase Integration (tự động) | Backend |
| `SUPABASE_SERVICE_KEY` | Supabase Dashboard | Backend |
| `VITE_VAPID_PUBLIC_KEY` | Bước 2 | Frontend + Build |
| `VAPID_PRIVATE_KEY` | Bước 2 | Chỉ Backend |
| `VAPID_SUBJECT` | `mailto:email@example.com` | Chỉ Backend |
| `SMTP_USER` | Địa chỉ Gmail (tùy chọn) | Chỉ Backend |
| `SMTP_PASS` | Gmail App Password (tùy chọn) | Chỉ Backend |

> **Lưu ý:** `VAPID_PRIVATE_KEY` KHÔNG được thêm prefix `VITE_` để tránh lộ ra frontend bundle.
>
> Telegram Bot Token & Chat ID được lưu trong database (bảng settings), không cần env var.

### Bước 6: Kiểm tra

| Kiểm tra | Cách thực hiện |
|----------|---------------|
| Frontend tải được | Mở URL Vercel → Dashboard hiển thị |
| API hoạt động | Truy cập `https://app.vercel.app/api/settings` → trả JSON |
| Web Push | Cài đặt → Bật thông báo → nhận subscription |
| Cron Job | Vercel Dashboard → Cron Jobs → `check-renewals` đã lên lịch |
| Telegram | Cài đặt → Bật Telegram → nhập token → gửi thử |

### Bước 7: Custom Domain (Tùy chọn)

1. Vercel → Settings → Domains → Add
2. Cấu hình DNS tại nhà cung cấp domain:

```
Type: CNAME
Name: reminder
Value: cname.vercel-dns.com
```

### Cài đặt PWA

- **iOS**: Safari → URL → Chia sẻ → **Thêm vào Màn hình chính** (iOS 16.4+ cho Push)
- **Android**: Chrome → Menu → **Thêm vào Màn hình chính**

---

## Nền tảng thay thế

### So sánh nền tảng

| | Vercel | Netlify | Cloudflare | Railway | Render | Docker | VPS |
|---|---|---|---|---|---|---|---|
| **Chi phí** | $0 | $0 | $0 | $5+ | $0-7 | $0* | $3+ |
| **Static** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **API** | ✅ | ✅ adapter | ✅ adapter | ✅ Express | ✅ Express | ✅ Express | ✅ Express |
| **Cron** | ✅ | ✅ | ✅ | ✅ | ✅ | Thủ công | Thủ công |
| **Database** | Supabase | Supabase | D1/Supabase | ✅ Managed | ✅ 90 ngày | ✅ Tự quản | ✅ Tự quản |
| **Auto-deploy** | ✅ Git | ✅ Git | ✅ Git | ✅ Git | ✅ Git | ❌ | ❌ |
| **Độ khó** | Dễ | Dễ | Trung bình | Dễ | Dễ | Trung bình | Khó |

*Docker: miễn phí nếu đã có server.

### Docker (Tự triển khai)

Dự án hỗ trợ triển khai Docker với Express server wrapper:

```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/api ./api
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
COPY --from=build /app/server.js ./
EXPOSE 3000
CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file: .env
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: renewals
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD:-changeme}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./supabase/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s

volumes:
  postgres_data:
```

```bash
cp .env.example .env    # Chỉnh sửa với giá trị của bạn
docker compose up -d
```

### Lựa chọn Database thay thế

| Nhà cung cấp | Free Tier | Dung lượng | Có Auth sẵn |
|--------------|-----------|-----------|-------------|
| **Supabase** (mặc định) | ✅ 500MB | 500MB | ✅ |
| **Neon** | ✅ 512MB | 512MB | ❌ |
| **Railway** | ⚠️ $5 dùng thử | 1GB | ❌ |
| **Tự triển khai** | ✅ Miễn phí | Không giới hạn | ❌ |

> Khi thay thế Supabase, bạn cần tự triển khai xác thực riêng (ví dụ: Clerk, Auth0, Firebase Auth).
