# Docker & Self-Hosted Rules

## Dự án: Renewal Reminder (OSS)

> Quy tắc khi tạo Docker setup và hướng dẫn self-hosted deployment.

## Docker Compose Architecture

```yaml
# ✅ 3-service architecture
services:
  app:        # Vite static + Express API server
  db:         # PostgreSQL 16
  cron:       # Node.js cron job (optional, có thể chạy trong app)
```

## Dockerfile Pattern

```dockerfile
# ✅ Multi-stage build: build → production
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS production
RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup
WORKDIR /app
COPY --from=build --chown=appuser:appgroup /app/dist ./dist
COPY --from=build --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=build --chown=appuser:appgroup /app/package.json ./
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s CMD curl -f http://localhost:3000/health || exit 1
CMD ["node", "server.js"]
```

## Environment Variables

```env
# ✅ Docker env vars dùng file .env riêng
# Không bao giờ hardcode trong Dockerfile hoặc docker-compose.yml

# Database (internal Docker network)
DATABASE_URL=postgresql://postgres:password@db:5432/renewals

# ✅ Dùng Docker secrets cho production
# ❌ Không pass sensitive data qua environment
```

## .dockerignore (bắt buộc)

```
node_modules/
dist/
.env
.env.*
.git/
.agent/
docs/
*.md
```

## Rules

| Rule | Mô tả |
|------|-------|
| Multi-stage build | Luôn dùng multi-stage để giảm image size |
| Non-root user | Container PHẢI chạy với non-root user |
| Health checks | Mọi service PHẢI có health check |
| .dockerignore | Bắt buộc có, exclude node_modules, .env, .git |
| Alpine base | Ưu tiên `-alpine` images cho size nhỏ |
| Secrets management | Dùng Docker secrets hoặc `.env` file, không hardcode |
| Network isolation | DB service dùng internal network, không expose port ra ngoài |
| Volume persistence | PostgreSQL data PHẢI dùng named volume |
| One-command start | `docker compose up -d` phải đủ để chạy toàn bộ |
| Schema auto-init | DB schema tự động chạy khi container start lần đầu |

## Self-Hosted VPS Pattern

```bash
# ✅ VPS deployment flow
# 1. Install prerequisites
sudo apt update && sudo apt install -y nodejs npm postgresql nginx

# 2. Clone & build
git clone https://github.com/websiteallship/renewreminder.git
cd renewreminder && npm install && npm run build

# 3. Setup database
sudo -u postgres createdb renewals
psql -d renewals -f supabase/schema.sql

# 4. Setup reverse proxy (Nginx)
# 5. Setup PM2 for process management
# 6. Setup cron job: crontab -e → 0 1 * * * curl http://localhost:3000/api/cron/check-renewals
```

## Anti-patterns

```dockerfile
# ❌ Chạy bằng root
USER root
CMD ["node", "server.js"]

# ✅ Chạy bằng non-root user
USER appuser
CMD ["node", "server.js"]

# ❌ Copy toàn bộ vào production image
COPY . .

# ✅ Chỉ copy artifacts cần thiết
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules

# ❌ Expose database port ra ngoài
ports:
  - "5432:5432"   # AI có thể brute-force

# ✅ Internal network only
networks:
  - backend       # internal: true
```
