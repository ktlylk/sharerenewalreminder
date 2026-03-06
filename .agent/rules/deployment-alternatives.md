# Deployment Alternatives Rules

## Dự án: Renewal Reminder (OSS)

> Quy tắc khi viết hướng dẫn deploy đa nền tảng và đảm bảo portability.

## Architecture Layers

```
┌─────────────────────────────────────────────┐
│  Layer 1: Static Frontend (Vite build)      │ ← Deploy anywhere
│  Layer 2: API Backend (Serverless/Express)  │ ← Platform-specific
│  Layer 3: Database (PostgreSQL)             │ ← Supabase or alternatives
│  Layer 4: Cron Job (Scheduled tasks)        │ ← Platform-specific
│  Layer 5: Notifications (Push + Telegram)   │ ← Pure Node.js, portable
└─────────────────────────────────────────────┘
```

## Frontend (Layer 1) — Portable

```bash
# ✅ Vite build output = static files → deploy bất kỳ đâu
npm run build   # → dist/ folder
# Serve dist/ bằng: Vercel, Netlify, Cloudflare Pages, Nginx, Apache, S3...
```

## API Backend (Layer 2) — Platform Adapter Pattern

```js
// ✅ Vercel format (hiện tại)
export default async function handler(req, res) {
    res.json({ data, error: null });
}

// ✅ Netlify adapter
exports.handler = async (event, context) => ({
    statusCode: 200,
    body: JSON.stringify({ data, error: null })
});

// ✅ Express adapter (Railway, Render, VPS)
app.get('/api/renewals', async (req, res) => {
    res.json({ data, error: null });
});

// ✅ Cloudflare Worker adapter
export default {
    async fetch(request, env) {
        return Response.json({ data, error: null });
    }
};
```

## Database (Layer 3) — PostgreSQL Compatible

| Provider | Connection | Auth Built-in |
|----------|-----------|---------------|
| Supabase | `supabase-js` SDK | ✅ |
| Neon | Standard `pg` driver | ❌ |
| Railway Postgres | Standard `pg` driver | ❌ |
| Self-hosted | Standard `pg` driver | ❌ |

```js
// ✅ Khi thay thế Supabase, chỉ cần thay Fetcher layer
// src/fetchers/ là abstraction layer duy nhất cần thay đổi

// ❌ KHÔNG import supabase trực tiếp trong Page/View
import { supabase } from '../api.js'; // Chỉ dùng trong fetchers/
```

## Rules

| Rule | Mô tả |
|------|-------|
| Layer separation | Frontend, API, DB, Cron là 4 layers độc lập |
| Adapter pattern | Mỗi platform chỉ cần adapter, không refactor core logic |
| Fetcher abstraction | Database access PHẢI qua `src/fetchers/`, dễ swap provider |
| Static frontend | `dist/` là pure static, deploy bất kỳ CDN/hosting nào |
| Env var naming | Giữ nguyên tên biến, chỉ đổi giá trị cho platform mới |
| Schema portable | `supabase/schema.sql` chạy được trên mọi PostgreSQL >= 14 |
| No vendor lock-in | Core logic không import trực tiếp SDK vendor-specific |
| Cron alternatives | Mỗi platform có cách riêng, document rõ trong guide |
| Cost transparency | Mỗi guide PHẢI nêu chi phí free tier + limitations |

## Anti-patterns

```js
// ❌ Hardcode platform-specific logic trong core
if (process.env.VERCEL) { ... }

// ✅ Dùng abstraction, để adapter xử lý
const response = await apiClient.get('/renewals');

// ❌ Import supabase trong View
// src/views/dashboardView.js
import { supabase } from '../api.js';

// ✅ Import qua Fetcher
// src/views/dashboardView.js
import { fetchRenewals } from '../fetchers/renewalFetcher.js';
```
