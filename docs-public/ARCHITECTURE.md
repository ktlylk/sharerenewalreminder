# Architecture — Renewal Reminder

> **Page/View/State Model** — Pure Vanilla JS SPA architecture, no framework.

## System Architecture

```mermaid
graph TB
    subgraph "Frontend — Vercel Static"
        A[Vite PWA<br/>Vanilla JS]
        B[Service Worker<br/>Push Handler]
    end

    subgraph "Backend — Vercel Serverless"
        C[API Routes /api/*]
        D[Cron Job<br/>Daily 8AM VN]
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

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Vite + Vanilla JS | SPA, fast build, PWA |
| CSS | Tailwind CSS v4 | Utility-first, dark/light mode |
| Icons | Lucide Icons (SVG) | Clean, consistent icons |
| Components | Shoelace (Web Components) | Button, Dialog, Input, Badge |
| Backend | Vercel Serverless Functions | API routes, cron jobs |
| Database | Supabase PostgreSQL (Singapore) | Low latency for Asia |
| Push | Web Push (VAPID) | Browser notifications |
| Telegram | Telegram Bot API | Parallel alert channel |
| Cron | Vercel Cron Jobs | Daily renewal checks |

> **Total cost: $0/month** — All free tier.

## Page/View/State Model

Architecture inspired by [vanilla-starter](https://github.com/remarcmij/vanilla-starter):

| Layer | Responsibility | Location |
|-------|---------------|----------|
| **Page** | Logic, state, events, data fetching | `src/pages/` |
| **View** | DOM rendering & updates | `src/views/` |
| **State** | Immutable object (spread update) | Within Page |
| **Fetcher** | Supabase API calls | `src/fetchers/` |

```
src/
├── pages/          # Logic + state (xxxPage.js)
├── views/          # UI rendering (xxxView.js)
├── fetchers/       # Data layer (xxxFetcher.js)
├── lib/            # Utilities: router, theme, formatting
├── main.js         # Entry point
├── app.js          # App shell + route registration
└── styles.css      # Tailwind CSS v4 + design system
```

## Request Flows

### User Opens App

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
Vercel Cron (8 AM local) → /api/cron/check-renewals
  → Query Supabase (renewals expiring soon)
  → Check notification_log (prevent duplicates)
  → web-push.sendNotification() → Browser Push
  → fetch(telegram API) → Telegram message
  → Insert notification_log
```

## Integrations

### Supabase (Database)

| Config | Value |
|--------|-------|
| Region | Singapore (ap-southeast-1) |
| Latency from Asia | ~20-50ms |
| Free tier | 500MB DB, 1GB storage, 50k MAU |
| Client | `@supabase/supabase-js` |

### Vercel (Hosting + API + Cron)

| Feature | Config |
|---------|--------|
| Framework | Vite |
| Build | `npm run build` → `dist/` |
| API Routes | `/api/*.js` → Serverless Functions |
| Cron | `0 1 * * *` (01:00 UTC) |

### Web Push (VAPID)

| Item | Detail |
|------|--------|
| Protocol | VAPID |
| Server library | `web-push` npm |
| Browser API | Push API + Notification API + Service Worker |
| iOS support | ✅ iOS 16.4+ (PWA added to Home Screen) |

### Telegram Bot

| Item | Detail |
|------|--------|
| API | `https://api.telegram.org/bot<TOKEN>/sendMessage` |
| Setup | @BotFather → `/newbot` → get token |
| Format | Markdown (`parse_mode: 'Markdown'`) |
| Rate limit | 30 msg/sec (1 chat), 20 msg/min (group) |

## Tech Specs

| Spec | Value |
|------|-------|
| Node.js | >= 18 |
| Build | Vite 5+ |
| CSS | Tailwind CSS v4 + dual theme |
| Icons | Lucide Icons (SVG inline) |
| Components | Shoelace (Web Components) |
| Module | ES Modules (`import/export`) |
| Router | History API (`pushState` / `popstate`) |
| API Format | JSON `{ data, error }` |
| Date | ISO 8601 |
| Currency | VND (Integer) |
| Locale | vi-VN |
