# 🔔 Renewal Reminder

> Quản lý gia hạn hosting, domain, SSL với hệ thống thông báo tự động.

[![PWA](https://img.shields.io/badge/PWA-Ready-6366F1?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Vite](https://img.shields.io/badge/Vite-7.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-Private-red)]()

---

## 📋 Vấn đề

Quản lý nhiều hosting và tên miền cho nhiều khách hàng. Dễ quên gia hạn dẫn đến:

- 🚨 Website khách hàng bị down
- 💸 Mất phí phạt hoặc mất tên miền
- 📉 Giảm uy tín, mất khách hàng

## 💡 Giải pháp

**PWA (Progressive Web App)** với cảnh báo tự động đa kênh:

```
📱 Cài trực tiếp lên Home Screen
🔔 Web Push Notification (VAPID)
🤖 Telegram Bot cảnh báo
⏰ Cron job tự động 8h sáng VN
📊 Theo dõi chi phí + lịch sử gia hạn
```

---

## 🛠️ Tech Stack

| Layer | Công nghệ | Mục đích |
| --- | --- | --- |
| Frontend | Vite + Vanilla JS | SPA, fast build |
| CSS | Tailwind CSS v4 | Utility-first, dark mode |
| Icons | Lucide Icons (SVG) | Icon sạch, không emoji |
| Components | Shoelace (Web Components) | Button, Dialog, Input, Badge |
| Backend | Vercel Serverless Functions | API routes, cron jobs |
| Database | Supabase PostgreSQL (Singapore) | Low latency cho VN |
| Notifications | Web Push (VAPID) + Telegram Bot | Đa kênh cảnh báo |
| Architecture | Page/View/State Model | Separation of concerns |

> **Tổng chi phí: $0/tháng** — Toàn bộ free tier

---

## 🏗️ Kiến trúc

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  PWA Client  │────▶│   Vercel     │────▶│  Supabase    │
│  (Vite SPA)  │     │  Serverless  │     │  PostgreSQL  │
└──────────────┘     └──────┬───────┘     └──────────────┘
                           │
                    ┌──────┴───────┐
                    │   Cron Job   │
                    │  (8h VN/day) │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              ▼                         ▼
      ┌──────────────┐         ┌──────────────┐
      │  Web Push    │         │  Telegram    │
      │  (VAPID)     │         │  Bot API     │
      └──────────────┘         └──────────────┘
```

### Page/View/State Architecture

```
src/
├── pages/          # Logic + routing (xxxPage.js)
├── views/          # UI rendering (xxxView.js)
├── fetchers/       # Data layer (xxxFetcher.js)
├── lib/            # Utilities, helpers
├── main.js         # Entry point + router
├── shoelace.js     # Shoelace component imports
├── icons.js        # Lucide icon helpers
└── styles.css      # Tailwind CSS + custom theme
```

---

## ✨ Tính năng

### Core

| # | Tính năng | Mô tả |
| --- | --- | --- |
| 1 | 📊 Dashboard | Tổng quan renewals theo urgency (quá hạn, sắp hạn, an toàn) |
| 2 | ✏️ CRUD Renewal | Thêm/sửa/xóa hosting, domain, SSL |
| 3 | 🔔 Web Push | Thông báo tự động theo mốc 30/14/7/3/1/0 ngày |
| 4 | 🤖 Telegram Bot | Gửi cảnh báo song song qua Telegram |
| 5 | 🔍 Search & Filter | Tìm theo khách hàng, loại dịch vụ, trạng thái |

### Advanced

| # | Tính năng | Mô tả |
| --- | --- | --- |
| 6 | 🔄 Renewal History | Lịch sử gia hạn từng item |
| 7 | 📊 Cost Analytics | Thống kê chi phí theo tháng/năm/khách |
| 8 | 💾 Export/Import | Backup và khôi phục dữ liệu JSON |
| 9 | ⚙️ Settings | Cấu hình kênh thông báo Push/Telegram |
| 10 | 📱 PWA Install | Cài lên iOS/Android Home Screen |

---

## 🚀 Bắt đầu

### Yêu cầu

- Node.js >= 18
- npm >= 9

### Cài đặt

```bash
# Clone repository
git clone https://github.com/your-username/toolthongbao.git
cd toolthongbao

# Cài dependencies
npm install

# Chạy dev server
npm run dev
```

App sẽ chạy tại `http://localhost:5173`

### Environment Variables

Tạo file `.env` tại root:

```env
# Supabase
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Web Push (VAPID)
VAPID_PUBLIC_KEY=your-public-key
VAPID_PRIVATE_KEY=your-private-key
VAPID_EMAIL=mailto:you@example.com

# Telegram Bot
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

### Scripts

```bash
npm run dev      # Development server (localhost:5173)
npm run build    # Production build
npm run preview  # Preview production build
```

---

## 📂 Cấu trúc dự án

```
toolthongbao/
├── .agent/                   # AI Agent configuration
│   ├── README.md             # Agent entry point
│   ├── rules/                # 8 coding rules
│   ├── workflows/            # 5 workflows (project-init, code-review, fixbug, update-docs, project-review)
│   └── skills/               # 23 AI skills
├── docs/                     # Documentation (20+ files)
│   ├── README.md             # Docs navigation hub
│   ├── CORE_*.md             # Project, Architecture, Database, Features, State Machine
│   ├── ARCH_*.md             # Integrations, Technical Specs
│   ├── MODULE_*.md           # Notification, Renewal
│   ├── GOV_*.md              # Coding Standards, UX Guidelines
│   ├── OPS_*.md              # Deployment, Testing
│   ├── REF_*.md              # Database Comparison, AI Handover
│   └── TRACK_*.md            # Status, Changelog, Decisions, Blueprint
├── src/                      # Source code
│   ├── pages/                # Page logic
│   ├── views/                # UI components
│   ├── fetchers/             # Data layer
│   ├── lib/                  # Utilities
│   ├── main.js               # App entry point
│   ├── styles.css            # Tailwind CSS styles
│   ├── icons.js              # Lucide icon helpers
│   └── shoelace.js           # Shoelace component setup
├── api/                      # Vercel serverless functions
├── index.html                # SPA entry HTML
├── vite.config.js            # Vite configuration
├── package.json              # Dependencies
└── README.md                 # ← Bạn đang đọc file này
```

---

## 📖 Tài liệu

Toàn bộ tài liệu dự án nằm trong thư mục [`docs/`](docs/README.md).

| Nhóm | Files | Nội dung |
| --- | --- | --- |
| **CORE_** | 6 files | Nền tảng: Project, Architecture, Database, Features, State Machine, AI Context |
| **ARCH_** | 2 files | Integrations, Technical Specs |
| **MODULE_** | 2 files | Notification, Renewal |
| **GOV_** | 2 files | Coding Standards, UX Guidelines |
| **OPS_** | 2 files | Deployment, Testing |
| **REF_** | 2 files | Database Comparison, AI Handover |
| **TRACK_** | 4 files | Status, Changelog, Decisions, Blueprint |

---

## 🤖 Phát triển với AI Agent

Dự án được thiết kế để AI Agent (Antigravity/Gemini) có thể hiểu và phát triển hiệu quả:

- **Entry Point**: [`.agent/README.md`](.agent/README.md) — ngữ cảnh tổng cho AI
- **Rules**: 8 files coding rules bắt buộc tuân thủ
- **Skills**: 23 skills từ UI/UX đến Security, Debugging
- **Workflows**: 5 quy trình chuẩn

```bash
# Cài đặt đầy đủ AI Skills cho member mới
python docs/skills/setup_skills.py
```

### Workflows có sẵn

| Workflow | Lệnh | Mô tả |
| --- | --- | --- |
| 🚀 Init Project | `/project-init` | Quy trình chuẩn xây dựng dự án từ đầu |
| 📝 Update Docs | `/update-docs` | Cập nhật tài liệu sau thay đổi code |
| 🐛 Fix Bug | `/fixbug` | Gỡ lỗi có hệ thống |
| 🔍 Code Review | `/code-review` | Review code theo chuẩn kiến trúc |
| 📊 Project Review | `/project-review` | Đánh giá tổng thể dự án |

---

## 🗺️ Roadmap

Xem chi tiết tại [`docs/TRACK_BLUEPRINT.md`](docs/TRACK_BLUEPRINT.md)

| Phase | Nội dung | Trạng thái |
| --- | --- | --- |
| Phase 0 | Planning & Documentation | ✅ Hoàn tất |
| Phase 1 | Foundation (Vite + Tailwind + Router) | ✅ Hoàn tất |
| Phase 2 | Database + API | ⏳ Chưa bắt đầu |
| Phase 3 | Core UI (Dashboard, CRUD, Search) | ⏳ Chưa bắt đầu |
| Phase 4 | Advanced (Analytics, Export, Settings) | ⏳ Chưa bắt đầu |
| Phase 5 | Notifications (Push + Telegram + Cron) | ⏳ Chưa bắt đầu |
| Phase 6 | Polish & Deploy | ⏳ Chưa bắt đầu |

---

## 📜 Architecture Decisions

| ADR | Quyết định | Lý do |
| --- | --- | --- |
| ADR-001 | PWA thay vì Native iOS | $0, cross-platform, không cần Mac |
| ADR-002 | Supabase (Singapore) | Free, low latency VN, PostgreSQL |
| ADR-003 | Vercel Free Tier | Serverless, cron, auto-deploy |
| ADR-004 | Dual Notification | Push + Telegram cho đa kênh |
| ADR-005 | Vanilla JS | Nhẹ, nhanh, không framework overhead |
| ADR-006 | Tailwind v4 + Lucide + Shoelace | Modern CSS, SVG icons, Web Components |

---

## 📄 License

Private — Not for distribution.

---

<p align="center">
  Made with ❤️ for managing renewals without stress.
</p>
