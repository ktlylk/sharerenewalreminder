# Deployment Guide — Renewal Reminder

## Vercel + Supabase (Default — $0/month)

### Step 1: Setup Supabase

1. Create project at [supabase.com](https://supabase.com) — Region: **Singapore**
2. Go to **SQL Editor**, run [`supabase/schema.sql`](../supabase/schema.sql)
3. Copy **Project URL** and **Anon Key** from **Settings > API**

### Step 2: Generate VAPID Keys

```bash
npx web-push generate-vapid-keys
# → VITE_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
```

### Step 3: Setup Telegram Bot (Optional)

1. Telegram → @BotFather → `/newbot`
2. Copy Bot Token
3. Get Chat ID: send message to bot → `https://api.telegram.org/bot<TOKEN>/getUpdates`

### Step 4: Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → Import → Framework: **Vite**
3. Connect **Supabase Integration**: Vercel → Integrations → Supabase
4. Build command: `npm run build`, Output: `dist`

### Step 5: Environment Variables

Configure in **Vercel → Settings → Environment Variables**:

| Variable | Source | Scope |
|----------|--------|-------|
| `VITE_SUPABASE_URL` | Supabase Dashboard | Frontend + Build |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard | Frontend + Build |
| `SUPABASE_URL` | Supabase Integration (auto) | Backend |
| `SUPABASE_SERVICE_KEY` | Supabase Dashboard | Backend |
| `VITE_VAPID_PUBLIC_KEY` | Step 2 | Frontend + Build |
| `VAPID_PRIVATE_KEY` | Step 2 | Backend only |
| `VAPID_SUBJECT` | `mailto:your@email.com` | Backend only |
| `SMTP_USER` | Gmail address (optional) | Backend only |
| `SMTP_PASS` | Gmail App Password (optional) | Backend only |

> **Note:** `VAPID_PRIVATE_KEY` must NOT have `VITE_` prefix to avoid exposing it in frontend bundle.
>
> Telegram Bot Token & Chat ID are stored in database (settings table), no env var needed.

### Step 6: Verify

| Check | How |
|-------|-----|
| Frontend loads | Open Vercel URL → Dashboard visible |
| API works | Visit `https://your-app.vercel.app/api/settings` → JSON response |
| Web Push | Settings → Enable notifications → receive subscription |
| Cron Job | Vercel Dashboard → Cron Jobs → `check-renewals` scheduled |
| Telegram | Settings → Enable Telegram → enter token → test send |

### Step 7: Custom Domain (Optional)

1. Vercel → Settings → Domains → Add
2. Configure DNS at your domain provider:

```
Type: CNAME
Name: reminder
Value: cname.vercel-dns.com
```

### PWA Install

- **iOS**: Safari → URL → Share → **Add to Home Screen** (iOS 16.4+ for Push)
- **Android**: Chrome → Menu → **Add to Home Screen**

---

## Alternative Platforms

### Platform Comparison

| | Vercel | Netlify | Cloudflare | Railway | Render | Docker | VPS |
|---|---|---|---|---|---|---|---|
| **Cost** | $0 | $0 | $0 | $5+ | $0-7 | $0* | $3+ |
| **Static** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **API** | ✅ | ✅ adapter | ✅ adapter | ✅ Express | ✅ Express | ✅ Express | ✅ Express |
| **Cron** | ✅ | ✅ | ✅ | ✅ | ✅ | Manual | Manual |
| **Database** | Supabase | Supabase | D1/Supabase | ✅ Managed | ✅ 90 days | ✅ Self | ✅ Self |
| **Auto-deploy** | ✅ Git | ✅ Git | ✅ Git | ✅ Git | ✅ Git | ❌ | ❌ |
| **Difficulty** | Easy | Easy | Medium | Easy | Easy | Medium | Hard |

*Docker: free if you already have a server.

### Docker (Self-hosted)

The project includes support for Docker deployment with an Express server wrapper:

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
cp .env.example .env    # Edit with your values
docker compose up -d
```

### Database Alternatives

| Provider | Free Tier | Storage | Auth Built-in |
|----------|-----------|---------|---------------|
| **Supabase** (default) | ✅ 500MB | 500MB | ✅ |
| **Neon** | ✅ 512MB | 512MB | ❌ |
| **Railway** | ⚠️ $5 trial | 1GB | ❌ |
| **Self-hosted** | ✅ Free | Unlimited | ❌ |

> When replacing Supabase, you'll need to implement authentication separately (e.g., Clerk, Auth0, Firebase Auth).
