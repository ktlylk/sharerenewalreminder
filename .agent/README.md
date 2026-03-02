# Renewal Reminder App — AI Agent Context

> **Đọc file này ĐẦU TIÊN** khi bắt đầu session mới để hiểu toàn bộ dự án.

## 🎯 Dự án là gì?

**PWA quản lý gia hạn** hosting, domain, SSL cho nhiều khách hàng. Gửi thông báo tự động qua **Web Push** + **Telegram Bot** trước khi hết hạn. Deploy miễn phí trên **Vercel** + **Supabase**.

## 🏗️ Architecture: Page/View/State Model

Dự án tuân theo kiến trúc [vanilla-starter](https://github.com/remarcmij/vanilla-starter):

| Layer | Trách nhiệm | Folder | Naming |
|-------|-------------|--------|--------|
| **Page** | Logic, state, events | `src/pages/` | `createXXXPage()` |
| **View** | DOM render + update | `src/views/` | `createXXXView(props)` |
| **State** | Immutable object | Trong Page | `state = { ...state }` |
| **Fetcher** | Supabase API calls | `src/fetchers/` | `fetchXXX()` |

> ⚠️ **BẮT BUỘC**: Đọc `.agent/rules/page-view-state-architecture.md` trước khi viết code.

## 🛠️ Tech Stack

| Layer | Công nghệ |
|-------|----------|
| Frontend | Vite + Vanilla JS + CSS Variables |
| CSS | Tailwind CSS v4 |
| Icons | Lucide Icons (SVG inline) |
| Components | Shoelace (Web Components) |
| Backend | Vercel Serverless Functions |
| Database | Supabase PostgreSQL (Singapore) |
| Push | Web Push VAPID |
| Messaging | Telegram Bot API |
| Cron | Vercel Cron Jobs (8h sáng VN) |

## 📂 File Structure

```
toolthongbao/
├── index.html
├── vite.config.js
├── vercel.json                   # Cron config
├── public/                       # PWA assets
│   ├── manifest.json
│   ├── sw.js
│   └── icons/
├── src/
│   ├── main.js                   # Entry point
│   ├── app.js                    # Router setup
│   ├── api.js                    # Supabase client
│   ├── styles.css                # Dual theme design system
│   ├── shoelace.js               # Shoelace components
│   ├── icons.js                  # Lucide icon helper
│   ├── pages/                    # Page functions
│   ├── views/                    # View functions
│   ├── fetchers/                 # Supabase queries
│   └── lib/                      # Utilities
│       └── theme.js              # Light/Dark mode toggle
├── api/                          # Vercel API routes
│   └── cron/check-renewals.js
├── supabase/schema.sql
├── docs/                         # Documentation
│   ├── README.md                 # Navigation hub
│   ├── CORE_*.md                 # Project, Architecture, DB, Features, State
│   ├── ARCH_*.md                 # Integrations, Tech specs
│   ├── MODULE_*.md               # Notification, Renewal
│   ├── GOV_*.md                  # Coding standards, UX
│   ├── OPS_*.md                  # Deployment, Testing
│   ├── REF_*.md                  # Database comparison, AI handover
│   ├── TRACK_*.md                # Status, Changelog, Decisions
│   └── skills/                   # Agent skill setup
└── .agent/
    ├── README.md                 # ← BẠN ĐANG ĐỌC FILE NÀY
    ├── rules/                    # Coding rules cho AI
    └── skills/                   # AI Agent Skills
```

---

## 📋 Quy trình làm việc cho AI Agent

### Bước 1: Hiểu dự án

1. Đọc file này (`.agent/README.md`)
2. Đọc `docs/CORE_PROJECT.md` — vấn đề & giải pháp
3. Đọc `docs/CORE_ARCHITECTURE.md` — kiến trúc tổng quan
4. Đọc `docs/CORE_FEATURES.md` — đặc tả tính năng chi tiết

### Bước 2: Nắm kiến trúc

1. Đọc `docs/ARCH_TECHNICAL_SPECS.md` — file structure & tech specs
2. Đọc `docs/CORE_STATE_MACHINE.md` — state machines
3. Đọc `docs/CORE_DATABASE.md` — database schema

### Bước 3: Tuân thủ Rules (BẮT BUỘC)

Trước khi viết bất kỳ dòng code nào, **PHẢI** đọc các rules:

| Rule | File | Mục đích |
|------|------|---------|
| **Architecture** | `rules/page-view-state-architecture.md` | Page/View/State pattern |
| **Components** | `rules/component-architecture.md` | Mapping Pages/Views/Fetchers |
| **Conventions** | `rules/project-conventions.md` | Naming, style, git |
| **Database** | `rules/supabase-database.md` | Supabase query patterns |
| **PWA** | `rules/pwa-service-worker.md` | Service Worker, caching |
| **API** | `rules/vercel-serverless.md` | Vercel functions, cron |
| **Security** | `rules/security.md` | Validation, XSS, secrets |
| **Notifications** | `rules/notification-system.md` | Push + Telegram flow |

### Bước 4: Sử dụng Skills

Agent Skills nằm trong `.agent/skills/`. Khi cần kiến thức chuyên sâu, đọc `SKILL.md` trong folder tương ứng:

| Skill | Khi nào dùng |
|-------|-------------|
| `00_ui-ux-pro-max` | Thiết kế UI/UX |
| `01_frontend-dev-guidelines` | Code frontend |
| `02_modern-javascript-patterns` | Viết Vanilla JS |
| `03_postgres-best-practices` | Tối ưu database |
| `04_vercel-deployment` | Deploy production |
| `05_backend-dev-guidelines` | Code API routes |
| `06_api-design-principles` | Thiết kế API |
| `07-09` Security skills | Khi liên quan bảo mật |
| `10-11` Debug skills | Khi gỡ lỗi |
| `12-13` Testing skills | Khi viết test |
| `14-17` Quality skills | Khi refactor/review |
| `18_telegram-bot-builder` | Khi code Telegram Bot |

### Bước 5: Cập nhật Tracking

Sau khi hoàn thành task:

- Cập nhật `docs/TRACK_STATUS.md` — đánh dấu hoàn tất
- Cập nhật `docs/TRACK_CHANGELOG.md` — ghi lại thay đổi

---

## ⚠️ Quy tắc KHÔNG được vi phạm

1. **Vanilla JS only** — KHÔNG dùng React, Vue, Angular, jQuery
2. **Page/View/State** — Page xử lý logic, View chỉ render DOM
3. **Immutable state** — `state = { ...state, key: value }`, KHÔNG mutate
4. **Events via props** — Page truyền handler → View qua props
5. **Fetcher layer** — Mọi Supabase call phải qua `src/fetchers/`
6. **Service key backend only** — KHÔNG expose `SUPABASE_SERVICE_KEY` ra frontend
7. **textContent > innerHTML** — Chống XSS khi render user data
8. **Validate server-side** — KHÔNG tin input từ frontend
9. **Vietnamese UI** — Text hiển thị tiếng Việt, code tiếng Anh
10. **Mobile-first** — Thiết kế cho 375px trước

## 🔑 Environment Variables

| Variable | Scope | Secret? |
|----------|-------|---------|
| `VITE_SUPABASE_URL` | Frontend | ❌ |
| `VITE_SUPABASE_ANON_KEY` | Frontend | ❌ |
| `VITE_VAPID_PUBLIC_KEY` | Frontend | ❌ |
| `SUPABASE_SERVICE_KEY` | Backend | ✅ |
| `VAPID_PRIVATE_KEY` | Backend | ✅ |
| `VAPID_EMAIL` | Backend | ❌ |
| `TELEGRAM_BOT_TOKEN` | Backend | ✅ |
| `TELEGRAM_CHAT_ID` | Backend | ❌ |
| `CRON_SECRET` | Backend | ✅ |

## 📚 Docs Navigation

| Prefix | Nội dung | Khi nào đọc |
|--------|---------|-------------|
| `CORE_` | Nền tảng dự án | Luôn đọc đầu tiên |
| `ARCH_` | Chi tiết kỹ thuật | Khi cần hiểu integrations, file structure |
| `MODULE_` | Modules chức năng | Khi code feature cụ thể |
| `GOV_` | Quy chuẩn | Khi cần check naming, style, UX |
| `OPS_` | Vận hành | Khi deploy hoặc test |
| `REF_` | Tham khảo | Khi cần context thêm |
| `TRACK_` | Tiến độ | Sau khi hoàn thành task |
