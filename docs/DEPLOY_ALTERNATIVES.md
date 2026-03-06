# Deployment Alternatives / Các lựa chọn Deploy

> Ngoài Supabase + Vercel, dự án có thể deploy trên nhiều nền tảng khác.
> Beyond Supabase + Vercel, this project can be deployed on many other platforms.

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│  Layer 1: Static Frontend  │  Vite build → dist/ folder  │
│  Layer 2: API Backend      │  Serverless or Express       │
│  Layer 3: Database         │  PostgreSQL >= 14            │
│  Layer 4: Cron Job         │  Scheduled task (daily 8AM)  │
│  Layer 5: Notifications    │  Web Push + Telegram Bot     │
└──────────────────────────────────────────────────────────┘
```

| Layer | Vendor Lock-in | Portable? |
|-------|---------------|-----------|
| Frontend (Vite static) | ❌ None | ✅ Deploy anywhere |
| API (`/api/` functions) | ⚠️ Vercel format | Needs adapter |
| Database (PostgreSQL) | ⚠️ Supabase SDK | Schema is standard SQL |
| Cron (`vercel.json`) | ⚠️ Vercel crons | Platform-specific |
| Notifications (VAPID + Telegram) | ❌ None | ✅ Pure Node.js |

---

## 📋 Table of Contents

1. [Vercel (Default)](#1-vercel--supabase-default)
2. [Netlify](#2-netlify--supabase)
3. [Cloudflare Pages](#3-cloudflare-pages--workers)
4. [Railway](#4-railway)
5. [Render](#5-render)
6. [Docker (Self-hosted)](#6-docker-self-hosted)
7. [VPS Manual](#7-vps--shared-hosting)
8. [Database Alternatives](#8-database-alternatives)

---

## 1. Vercel + Supabase (Default)

> **Chi phí: $0/tháng** | ⭐ Recommended

Đây là setup mặc định. Xem [OPS_DEPLOYMENT.md](OPS_DEPLOYMENT.md) và [DEPLOY_VERCEL.md](DEPLOY_VERCEL.md).

```bash
npm i -g vercel
vercel --prod
```

| ✅ Pros | ❌ Cons |
|---------|---------|
| Zero config, auto-deploy | Serverless cold starts (~200ms) |
| Free cron jobs | Free tier: 10s max function duration |
| Supabase integration | Vercel-specific function format |
| Global CDN | |

---

## 2. Netlify + Supabase

> **Chi phí: $0/tháng**

### Frontend

```bash
# Build command
npm run build

# Publish directory
dist
```

### API Functions

Netlify Functions dùng format khác Vercel. Tạo adapter:

```
netlify/
└── functions/
    └── renewals.js
```

```js
// netlify/functions/renewals.js
// Adapter: Vercel handler → Netlify handler
import handler from '../../api/renewals.js';

export const handler = async (event, context) => {
    // Tạo mock req/res objects
    const req = {
        method: event.httpMethod,
        body: event.body ? JSON.parse(event.body) : null,
        query: event.queryStringParameters || {},
        headers: event.headers,
    };

    let statusCode = 200;
    let responseBody = {};

    const res = {
        status: (code) => { statusCode = code; return res; },
        json: (data) => { responseBody = data; },
        setHeader: () => res,
        end: () => {},
    };

    await handler(req, res);

    return {
        statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(responseBody),
    };
};
```

### Cron Job

Dùng [Netlify Scheduled Functions](https://docs.netlify.com/functions/scheduled-functions/):

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"
  functions = "netlify/functions"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200
```

| ✅ Pros | ❌ Cons |
|---------|---------|
| Free tier generous | Cần adapter cho API functions |
| Scheduled functions | Khác format với Vercel |
| Form handling | |

---

## 3. Cloudflare Pages + Workers

> **Chi phí: $0/tháng**

### Frontend

```bash
# Cloudflare Pages auto-detects Vite
# Build command: npm run build
# Output: dist
```

### API (Cloudflare Workers)

Workers dùng Web standard Fetch API:

```js
// functions/api/renewals.js (Cloudflare Pages Functions)
export async function onRequest(context) {
    const { request, env } = context;

    // Dùng env bindings thay vì process.env
    const supabaseUrl = env.SUPABASE_URL;
    const supabaseKey = env.SUPABASE_SERVICE_KEY;

    // ... logic giống Vercel handler

    return Response.json({ data, error: null });
}
```

### Cron Job

Dùng [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/):

```toml
# wrangler.toml
[triggers]
crons = ["0 1 * * *"]  # 1:00 UTC = 8:00 AM VN
```

### Database Alternative: Cloudflare D1

Thay Supabase bằng D1 (SQLite at edge):

```toml
# wrangler.toml
[[d1_databases]]
binding = "DB"
database_name = "renewals"
database_id = "xxx"
```

> ⚠️ D1 là SQLite, không phải PostgreSQL. Cần migrate schema.

| ✅ Pros | ❌ Cons |
|---------|---------|
| 0ms cold start | Workers format khác biệt |
| 100K free requests/day | D1 là SQLite, khác PostgreSQL |
| Global edge network | Cần refactor nếu dùng D1 |

---

## 4. Railway

> **Chi phí: $5 trial credit** → ~$5-7/tháng sau trial

Railway chạy cả frontend + backend trên 1 service Node.js.

### Setup

```bash
# 1. Tạo Express server wrapper
# Xem file server.js ở section Docker bên dưới

# 2. Deploy
npm i -g @railway/cli
railway login
railway init
railway up
```

### Environment Variables

Cấu hình trong Railway Dashboard → Variables.

### Database

Railway cung cấp **PostgreSQL managed**:

```bash
railway add --plugin postgresql
# → Tự động set DATABASE_URL
```

Chạy schema:

```bash
railway run psql $DATABASE_URL < supabase/schema.sql
```

### Cron Job

Dùng Railway Cron Service hoặc `node-cron` trong app:

```js
// Thêm vào server.js
import cron from 'node-cron';

// 8:00 AM VN (1:00 UTC)
cron.schedule('0 1 * * *', async () => {
    await checkRenewals();
});
```

| ✅ Pros | ❌ Cons |
|---------|---------|
| PostgreSQL managed | Không free lâu dài |
| Simple deploy | $5/tháng minimum |
| Git auto-deploy | |

---

## 5. Render

> **Chi phí: $0 (static) + $7/tháng (web service)**

### Frontend (Static Site — Free)

```yaml
# render.yaml
services:
  - type: web
    name: renewal-reminder
    runtime: static
    buildCommand: npm run build
    staticPublishPath: dist
    routes:
      - type: rewrite
        source: /*
        destination: /index.html
```

### Backend (Web Service — $7/mo)

```yaml
  - type: web
    name: renewal-api
    runtime: node
    buildCommand: npm install
    startCommand: node server.js
    envVars:
      - key: SUPABASE_URL
        sync: false
      - key: SUPABASE_SERVICE_KEY
        sync: false
```

### Database

Render cung cấp **PostgreSQL free** (90 ngày):

```bash
# Dashboard → New → PostgreSQL
# Copy Internal Database URL
```

### Cron Job

```yaml
  - type: cron
    name: check-renewals
    runtime: node
    schedule: "0 1 * * *"
    buildCommand: npm install
    startCommand: node scripts/cron-check.js
```

| ✅ Pros | ❌ Cons |
|---------|---------|
| Static site free | Web service $7/mo |
| PostgreSQL free 90 days | DB expires after trial |
| render.yaml config | Spin-down on free tier |

---

## 6. Docker (Self-hosted)

> **Chi phí: $0** (nếu đã có server)

### Tạo Express Server Wrapper

```js
// server.js (thêm vào root project)
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, 'dist')));

// Import and mount API routes
// Mỗi route cần adapter từ Vercel handler → Express
const mountVercelHandler = (routePath, handlerModule) => {
    app.all(routePath, async (req, res) => {
        try {
            const handler = (await handlerModule).default;
            await handler(req, res);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
};

mountVercelHandler('/api/renewals', import('./api/renewals.js'));
mountVercelHandler('/api/analytics', import('./api/analytics.js'));
mountVercelHandler('/api/settings', import('./api/settings.js'));
mountVercelHandler('/api/notifications', import('./api/notifications.js'));
mountVercelHandler('/api/push/subscribe', import('./api/push/subscribe.js'));
mountVercelHandler('/api/notify/push', import('./api/notify/push.js'));
mountVercelHandler('/api/telegram/webhook', import('./api/telegram/webhook.js'));
mountVercelHandler('/api/cron/check-renewals', import('./api/cron/check-renewals.js'));
mountVercelHandler('/api/auth/login-log', import('./api/auth/login-log.js'));
mountVercelHandler('/api/renewals/batch', import('./api/renewals/batch.js'));

// SPA fallback
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Renewal Reminder running at http://localhost:${PORT}`);
});
```

### Dockerfile

```dockerfile
# Dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS production
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup
WORKDIR /app
COPY --from=build --chown=appuser:appgroup /app/dist ./dist
COPY --from=build --chown=appuser:appgroup /app/api ./api
COPY --from=build --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=build --chown=appuser:appgroup /app/package.json ./
COPY --from=build --chown=appuser:appgroup /app/server.js ./
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s CMD wget -qO- http://localhost:3000/ || exit 1
CMD ["node", "server.js"]
```

### Docker Compose

```yaml
# docker-compose.yml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_SERVICE_KEY=${SUPABASE_SERVICE_KEY}
      - VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
      - VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}
      - VITE_VAPID_PUBLIC_KEY=${VITE_VAPID_PUBLIC_KEY}
      - VAPID_PRIVATE_KEY=${VAPID_PRIVATE_KEY}
      - VAPID_SUBJECT=${VAPID_SUBJECT}
    depends_on:
      db:
        condition: service_healthy
    networks:
      - frontend
      - backend
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: renewals
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD:-changeme}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./supabase/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
    networks:
      - backend
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true

volumes:
  postgres_data:
```

### Run

```bash
# Copy env file
cp .env.example .env
# Edit .env with your values

# Start everything
docker compose up -d

# View logs
docker compose logs -f app

# Stop
docker compose down
```

| ✅ Pros | ❌ Cons |
|---------|---------|
| Full control | Cần server riêng |
| One-command start | Cần quản lý updates |
| Includes PostgreSQL | Cần setup cron riêng |
| No vendor lock-in | |

---

## 7. VPS / Shared Hosting

> **Chi phí: $3-10/tháng** (DigitalOcean, Linode, Vultr...)

### Prerequisites

```bash
# Ubuntu 22.04+
sudo apt update
sudo apt install -y nodejs npm postgresql nginx certbot
```

### Setup Steps

```bash
# 1. Clone & build
git clone https://github.com/websiteallship/renewreminder.git
cd renewreminder
npm install
npm run build

# 2. Setup PostgreSQL
sudo -u postgres createdb renewals
sudo -u postgres psql -d renewals -f supabase/schema.sql

# 3. Setup environment
cp .env.example .env
nano .env   # Fill in values, use local PostgreSQL URL

# 4. Install PM2
npm i -g pm2
pm2 start server.js --name renewal-reminder
pm2 save
pm2 startup

# 5. Setup Nginx reverse proxy
sudo nano /etc/nginx/sites-available/renewal-reminder
```

### Nginx Config

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site & SSL
sudo ln -s /etc/nginx/sites-available/renewal-reminder /etc/nginx/sites-enabled/
sudo certbot --nginx -d yourdomain.com
sudo systemctl reload nginx
```

### Cron Job

```bash
# 8:00 AM VN (1:00 UTC)
crontab -e
0 1 * * * curl -s http://localhost:3000/api/cron/check-renewals > /dev/null 2>&1
```

| ✅ Pros | ❌ Cons |
|---------|---------|
| Full control | Manual maintenance |
| Cheapest long-term | No auto-deploy |
| Any provider | Need Linux skills |

---

## 8. Database Alternatives

Nếu không muốn dùng Supabase, các lựa chọn PostgreSQL khác:

### Neon (Recommended)

> **Free tier: 512MB storage, auto-suspend**

```bash
# 1. Tạo project tại neon.tech
# 2. Copy connection string
# 3. Chạy schema
psql $DATABASE_URL < supabase/schema.sql
```

Thay Supabase client bằng `pg` driver trong fetchers:

```js
// Alternative: dùng pg driver thay supabase-js
import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

### Railway PostgreSQL

```bash
# Included with Railway deploy
# Auto-provisioned, connection string in env
```

### Self-hosted PostgreSQL

```bash
# Docker
docker run -d --name postgres \
  -e POSTGRES_DB=renewals \
  -e POSTGRES_PASSWORD=yourpass \
  -v pgdata:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:16-alpine

# Init schema
psql -h localhost -U postgres -d renewals -f supabase/schema.sql
```

### Comparison

| Provider | Free Tier | Storage | Region | Auth Built-in |
|----------|-----------|---------|--------|---------------|
| **Supabase** | ✅ 500MB | 500MB | Singapore 🇸🇬 | ✅ |
| **Neon** | ✅ 512MB | 512MB | Multiple | ❌ |
| **Railway** | ⚠️ $5 trial | 1GB | US/EU | ❌ |
| **ElephantSQL** | ✅ 20MB | 20MB | Multiple | ❌ |
| **Self-hosted** | ✅ Free | Unlimited | Your server | ❌ |

> **Note**: Khi thay Supabase, bạn cần implement authentication riêng (hoặc dùng Clerk, Auth0, Firebase Auth) vì Supabase Auth sẽ không available.

---

## Platform Comparison Summary

| | Vercel | Netlify | Cloudflare | Railway | Render | Docker | VPS |
|---|---|---|---|---|---|---|---|
| **Cost** | $0 | $0 | $0 | $5+ | $0-7 | $0* | $3+ |
| **Static** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **API** | ✅ | ✅ adapter | ✅ adapter | ✅ Express | ✅ Express | ✅ Express | ✅ Express |
| **Cron** | ✅ | ✅ | ✅ | ✅ | ✅ | Manual | Manual |
| **Database** | Supabase | Supabase | D1/Supabase | ✅ Managed | ✅ 90 days | ✅ Self | ✅ Self |
| **Auto-deploy** | ✅ Git | ✅ Git | ✅ Git | ✅ Git | ✅ Git | ❌ | ❌ |
| **Setup difficulty** | Easy | Easy | Medium | Easy | Easy | Medium | Hard |

*Docker: free nếu đã có server

---

## Need Help?

- 📖 [README.md](../README.md) — Project overview & quick start
- 🏗️ [CORE_ARCHITECTURE.md](CORE_ARCHITECTURE.md) — System architecture
- 🔧 [OPS_DEPLOYMENT.md](OPS_DEPLOYMENT.md) — Vercel deployment guide
- 🐛 [Issues](https://github.com/websiteallship/renewreminder/issues) — Report bugs or request features
