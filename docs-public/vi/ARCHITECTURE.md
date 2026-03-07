# Kiến trúc hệ thống — Renewal Reminder

> **Page/View/State Model** — Kiến trúc SPA thuần Vanilla JS, không framework.

## Sơ đồ kiến trúc

```mermaid
graph TB
    subgraph "Frontend — Vercel Static"
        A[Vite PWA<br/>Vanilla JS]
        B[Service Worker<br/>Push Handler]
    end

    subgraph "Backend — Vercel Serverless"
        C[API Routes /api/*]
        D[Cron Job<br/>8h sáng hàng ngày]
    end

    subgraph "Database — Supabase Free"
        E[(PostgreSQL<br/>Singapore Region)]
    end

    subgraph "Kênh thông báo"
        F[Web Push — VAPID]
        G[Telegram Bot API]
    end

    A <-->|REST API| C
    B <-.->|Push Events| F
    C <-->|Supabase JS| E
    D -->|Trigger| C
    C -->|Send Push| F
    C -->|Send Message| G
```

## Công nghệ sử dụng

| Lớp | Công nghệ | Mục đích |
|-----|-----------|---------|
| Frontend | Vite + Vanilla JS | SPA, build nhanh, PWA |
| CSS | Tailwind CSS v4 | Utility-first, dark/light mode |
| Icons | Lucide Icons (SVG) | Icon sạch, đồng nhất |
| Components | Shoelace (Web Components) | Button, Dialog, Input, Badge |
| Backend | Vercel Serverless Functions | API routes, cron jobs |
| Database | Supabase PostgreSQL (Singapore) | Latency thấp cho Việt Nam |
| Push | Web Push (VAPID) | Thông báo trình duyệt |
| Telegram | Telegram Bot API | Kênh cảnh báo song song |
| Cron | Vercel Cron Jobs | Kiểm tra gia hạn hàng ngày |

> **Tổng chi phí: $0/tháng** — Toàn bộ sử dụng free tier.

## Mô hình Page/View/State

Kiến trúc lấy cảm hứng từ [vanilla-starter](https://github.com/remarcmij/vanilla-starter):

| Lớp | Trách nhiệm | Vị trí |
|-----|-------------|--------|
| **Page** | Logic, state, events, gọi dữ liệu | `src/pages/` |
| **View** | Render và cập nhật DOM | `src/views/` |
| **State** | Object bất biến (spread update) | Trong Page |
| **Fetcher** | Gọi API Supabase | `src/fetchers/` |

```
src/
├── pages/          # Logic + state (xxxPage.js)
├── views/          # UI rendering (xxxView.js)
├── fetchers/       # Data layer (xxxFetcher.js)
├── lib/            # Utilities: router, theme, formatting
├── main.js         # Điểm vào
├── app.js          # App shell + đăng ký routes
└── styles.css      # Tailwind CSS v4 + design system
```

## Luồng xử lý

### Người dùng mở app

```
Trình duyệt → Vercel CDN → index.html + JS bundle
            → Đăng ký Service Worker
            → Supabase (tải danh sách renewals)
```

### Thao tác CRUD

```
Hành động người dùng → Frontend JS
                     → fetch("/api/renewals", { method, body })
                     → Vercel Function → Supabase query
                     → Response → Cập nhật UI
```

### Thông báo Push (Cron)

```
Vercel Cron (8h VN) → /api/cron/check-renewals
  → Query Supabase (renewals sắp hết hạn)
  → Kiểm tra notification_log (tránh trùng)
  → web-push.sendNotification() → Browser Push
  → fetch(telegram API) → Telegram message
  → Ghi notification_log
```

## Tích hợp bên ngoài

### Supabase (Database)

| Cấu hình | Giá trị |
|----------|---------|
| Region | Singapore (ap-southeast-1) |
| Latency từ VN | ~20-50ms |
| Free tier | 500MB DB, 1GB storage, 50k MAU |
| Client | `@supabase/supabase-js` |

### Vercel (Hosting + API + Cron)

| Tính năng | Cấu hình |
|-----------|---------|
| Framework | Vite |
| Build | `npm run build` → `dist/` |
| API Routes | `/api/*.js` → Serverless Functions |
| Cron | `0 1 * * *` (01:00 UTC = 08:00 VN) |

### Web Push (VAPID)

| Mục | Chi tiết |
|-----|---------|
| Giao thức | VAPID |
| Thư viện Server | `web-push` npm |
| Browser API | Push API + Notification API + Service Worker |
| Hỗ trợ iOS | ✅ iOS 16.4+ (PWA thêm vào Home Screen) |

### Telegram Bot

| Mục | Chi tiết |
|-----|---------|
| API | `https://api.telegram.org/bot<TOKEN>/sendMessage` |
| Thiết lập | @BotFather → `/newbot` → lấy token |
| Định dạng | Markdown (`parse_mode: 'Markdown'`) |
| Giới hạn | 30 msg/giây (1 chat), 20 msg/phút (group) |

## Thông số kỹ thuật

| Thông số | Giá trị |
|---------|---------|
| Node.js | >= 18 |
| Build | Vite 5+ |
| CSS | Tailwind CSS v4 + dual theme |
| Icons | Lucide Icons (SVG inline) |
| Components | Shoelace (Web Components) |
| Module | ES Modules (`import/export`) |
| Router | History API (`pushState` / `popstate`) |
| Định dạng API | JSON `{ data, error }` |
| Ngày tháng | ISO 8601 |
| Tiền tệ | VND (Integer) |
| Locale | vi-VN |
