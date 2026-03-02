# CORE_ARCHITECTURE — Kiến trúc hệ thống

> Architecture: **Page/View/State Model** ([vanilla-starter](https://github.com/remarcmij/vanilla-starter))
> Pages = Logic + State, Views = DOM only, Fetchers = API calls

## Architecture Diagram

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

    subgraph "Notification Channels"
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

## Request Flows

### User mở app

```
Browser → Vercel CDN → index.html + JS bundle
       → Service Worker register
       → Supabase (load renewals)
```

### CRUD Operations

```
User action → Frontend JS
            → fetch("/api/renewals", { method, body })
            → Vercel Function → Supabase query
            → Response → Update UI
```

### Push Notification (Cron)

```
Vercel Cron (8h sáng) → /api/cron/check-renewals
  → Query Supabase (renewals sắp hết hạn)
  → Check notification_log (tránh trùng)
  → web-push.sendNotification() → Browser Push
  → fetch(telegram API) → Telegram message
  → Insert notification_log
```

## Xem thêm

- [ARCH_TECHNICAL_SPECS.md](./ARCH_TECHNICAL_SPECS.md) — File structure chi tiết
- [ARCH_INTEGRATIONS.md](./ARCH_INTEGRATIONS.md) — Chi tiết tích hợp bên ngoài
