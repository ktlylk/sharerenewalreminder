# TRACK_CHANGELOG — Lịch sử thay đổi

## [0.2.0] — 2026-03-02 — Phase 2: Database + API

### Added

- 🗄️ `supabase/schema.sql` — 5 tables, indexes, `updated_at` trigger, seed data
- 🔌 `src/api.js` — Supabase client singleton (anon key, frontend)
- 🌐 API routes (Vercel Serverless, service_role key):
  - `api/renewals.js` — CRUD (GET/POST/PUT/DELETE, soft delete)
  - `api/renewals/[id]/history.js` — renew action + history
  - `api/analytics.js` — cost by customer/type/provider/year
  - `api/settings.js` — key-value config (GET/PUT)
- 📡 Frontend fetchers: `renewalsFetcher`, `historyFetcher`, `analyticsFetcher`, `settingsFetcher`
- ⚙️ `vercel.json` — cron `0 1 * * *` (8h VN) + SPA rewrites
- 🔐 `.env` + `.env.example` + `.gitignore`

### Verified

- ✅ Supabase connection test: 4 settings records retrieved from browser

---

## [0.1.0] — 2026-03-02 — Phase 1: Foundation

### Added

- 🏗️ Khởi tạo Vite project (vanilla JS, ES Modules)
- 📦 Cài dependencies: `@supabase/supabase-js`, `@shoelace-style/shoelace`, `lucide`, `tailwindcss` v4, `@tailwindcss/vite`, `web-push`
- 🎨 Tailwind CSS v4 + `@theme` design tokens (colors, fonts)
- 🧩 Shoelace Web Components setup (button, input, dialog, badge, select)
- 🔷 Lucide Icons helper (`src/icons.js`) với Sun, Moon, Globe, Server, Shield...
- 🌗 Light/Dark Mode toggle (`src/lib/theme.js`) — localStorage persist, Shoelace sync
- 📄 `index.html` với Google Fonts Inter, meta tags chuẩn PWA
- ⚙️ `vite.config.js` với Tailwind Vite plugin

---

## [0.0.1] — 2026-03-02 — Planning Phase

### Added

- 📄 Documentation chuẩn hóa (17 files theo UPPERCASE convention)
- 🧠 Agent Skills setup (19 skills: Frontend, Backend, Security, Testing, Debug)
- 📊 Database schema design (5 tables: renewals, renewal_history, push_subscriptions, notification_log, settings)
- 🔔 Notification system design (Web Push + Telegram, 7 reminder levels)
- 📈 Cost analytics design (theo tháng/năm/khách hàng/loại)
- 🔄 Renewal history design (variable cost/duration per renewal)

### Researched

- So sánh 6 database platforms → chọn Supabase (Singapore)
- PWA vs Native iOS → chọn PWA
- Free hosting options → Vercel + Supabase + Telegram ($0/tháng)
