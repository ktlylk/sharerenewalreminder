# 🔔 Renewal Reminder

> Smart renewal tracking & notification system for hosting, domains & SSL.
>
> Quản lý gia hạn hosting, domain, SSL với hệ thống thông báo tự động.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-Ready-6366F1?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![Vite](https://img.shields.io/badge/Vite-7.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?logo=vercel&logoColor=white)](https://vercel.com/)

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

## ⚡ Quick Start (5 minutes)

### Option A: One-Click Installer (khuyến nghị)

```bash
git clone https://github.com/ktlylk/sharerenewalreminder.git
cd sharerenewalreminder

# Windows — double-click file install.bat hoặc chạy:
.\install.bat

# Mac/Linux:
chmod +x install.sh && ./install.sh
```

### Option B: Manual Setup

```bash
git clone https://github.com/ktlylk/sharerenewalreminder.git
cd sharerenewalreminder
npm install

# Interactive setup wizard (auto-generates VAPID keys)
npm run setup

# Start dev server
npm run dev    # → http://localhost:5173
```

> 📖 See detailed setup below, or [deployment alternatives](docs/DEPLOY_ALTERNATIVES.md) for other platforms.
>
> 📚 **User Guide**: Sau khi cài đặt, đọc [Hướng dẫn sử dụng đầy đủ](public/docs/USER_GUIDE.html) để tìm hiểu tất cả tính năng.

---

## � Hướng dẫn cấu hình chi tiết

> Sau khi chạy Quick Start ở trên, tiếp tục cấu hình các dịch vụ bên dưới.

### Yêu cầu

- **Node.js** >= 18
- **npm** >= 9
- **Git**
- Tài khoản **Supabase** (free tier) — [supabase.com](https://supabase.com)
- Tài khoản **Vercel** (optional) — [vercel.com](https://vercel.com)

### Bước 1: Cấu hình Supabase Database

1. Tạo project mới tại [supabase.com](https://supabase.com) — chọn **Region: Singapore** (low latency cho VN)
2. Vào **SQL Editor**, chạy toàn bộ nội dung file [`supabase/schema.sql`](supabase/schema.sql) để tạo tables:
   - `renewals` — Danh sách hosting/domain/SSL
   - `renewal_history` — Lịch sử gia hạn
   - `push_subscriptions` — Push notification subscriptions
   - `notification_log` — Log thông báo đã gửi
   - `settings` — Cấu hình ứng dụng
   - `audit_log` — Nhật ký thay đổi
   - `login_logs` — Log đăng nhập & phát hiện thiết bị mới
3. Copy **Project URL** và **Anon Key** từ **Settings > API**

### Bước 2: Cấu hình Environment Variables

> 💡 Nếu bạn đã chạy `npm run setup` hoặc `install.bat/install.sh`, file `.env` đã được tạo sẵn và VAPID keys đã được auto-generate. Chỉ cần điền thêm Supabase keys.

```env
# Supabase (BẮT BUỘC)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Backend only (cho Vercel env vars)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

# Web Push — VAPID Keys (auto-generated bởi setup wizard)
VITE_VAPID_PUBLIC_KEY=your-public-key
VAPID_PRIVATE_KEY=your-private-key
VAPID_SUBJECT=mailto:you@example.com

# Telegram Bot (optional)
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id

# Gmail SMTP — Login Alert Email (optional)
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=xxxx-xxxx-xxxx-xxxx
```

### Bước 3: Custom SMTP (Khuyến nghị cho Production)

Supabase free plan giới hạn **2 emails/giờ** qua built-in SMTP. Để bỏ giới hạn này (cần cho login OTP 2FA), cấu hình SMTP riêng:

1. Vào **Supabase Dashboard** → **Authentication** → **SMTP Settings**
2. Bật **Enable Custom SMTP**
3. Điền thông tin (ví dụ Gmail):

| Field | Giá trị |
| --- | --- |
| Host | `smtp.gmail.com` |
| Port | `465` |
| Username | email Gmail |
| Password | App Password (16 ký tự) |
| Sender email | email Gmail |
| Sender name | `Renewal Reminder` |

> **Gmail App Password**: Google Account → Security → 2-Step Verification → App Passwords → Generate

### Bước 4: Deploy lên Vercel (Optional)

```bash
npm i -g vercel
vercel --prod
```

Nhớ cấu hình Environment Variables trên Vercel Dashboard.

---

## 📜 Scripts

```bash
npm run setup      # Interactive setup wizard
npm run dev        # Development server (localhost:5173)
npm run build      # Production build
npm run preview    # Preview production build
npm run seed       # Tạo 10 items mẫu ngẫu nhiên
npm run seed:clear # Xóa hết data cũ + tạo 10 items mới
```

### Seed Script (tạo data mẫu)

Seed script tạo data ngẫu nhiên cho **6 loại dịch vụ**: Domain, Hosting, SSL, Email, Storage (Lưu trữ), Khác.

```bash
# Cách dùng cơ bản
node scripts/seed.js           # Tạo 10 items mẫu
node scripts/seed.js 20        # Tạo 20 items
node scripts/seed.js --clear   # Xóa hết data cũ + tạo 10 items mới
node scripts/seed.js 15 --clear # Xóa hết + tạo 15 items

# Hoặc dùng npm scripts
npm run seed                   # = node scripts/seed.js
npm run seed:clear             # = node scripts/seed.js --clear
```

**Dữ liệu được tạo:**

| Thành phần | Mô tả |
| --- | --- |
| Tên dịch vụ | Pool 60+ tên thực tế theo từng loại (domain, hosting, storage...) |
| Khách hàng | 15 công ty/tổ chức VN ngẫu nhiên |
| Nhà cung cấp | Pool riêng theo loại (GoDaddy, AWS, Dropbox, DigiCert...) |
| Chi phí | Theo khoảng thực tế từng loại (Domain: 150K-800K, Storage: 500K-4M...) |
| Ngày hết hạn | Phân bổ đều từ quá hạn (-30 ngày) đến an toàn (+365 ngày) |
| Lịch sử | ~60% items có 1-3 lần gia hạn, chi phí biến động ±10% |

> **Lưu ý**: 7 items đầu tiên luôn được phân bổ vào 7 mức urgency (overdue → safe) để đảm bảo hiển thị đầy đủ trạng thái trên Dashboard.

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
├── pages/          # Logic + state management (xxxPage.js)
├── views/          # UI rendering, DOM manipulation (xxxView.js)
├── fetchers/       # Data layer — Supabase API calls (xxxFetcher.js)
├── lib/            # Utilities: router, formatDate, formatCurrency, theme
├── main.js         # Entry point
├── app.js          # App shell + route registration
├── reminder.js     # Reminder level calculator (7 levels)
├── shoelace.js     # Shoelace component imports
├── icons.js        # Lucide icon helpers + typeIcons map
└── styles.css      # Tailwind CSS v4 + design system
```

---

## 📂 Cấu trúc dự án

> Chi tiết đầy đủ xem tại [`STRUCTURE.md`](STRUCTURE.md)

---

## ✨ Tính năng

### Core (Phase 1–3 — ✅ Done)

| # | Tính năng | Mô tả |
| --- | --- | --- |
| 1 | 📊 Dashboard | Tổng quan renewals theo urgency, stat cards, search & filter |
| 2 | ✏️ CRUD Renewal | Thêm/sửa/xóa hosting, domain, SSL với đầy đủ validation |
| 3 | 🔍 Search & Filter | Tìm theo tên/khách hàng, lọc theo loại dịch vụ, sort đa tiêu chí |
| 4 | 🔄 Gia hạn | Modal gia hạn với auto-calculate ngày mới, lưu lịch sử |
| 5 | 📜 History | Bảng lịch sử gia hạn chi tiết cho từng item |

### Advanced (Phase 4–8 — ✅ Done)

| # | Tính năng | Mô tả |
| --- | --- | --- |
| 6 | 🗑️ Thùng rác | Xóa mềm & khôi phục, tự động xóa quá 45 ngày |
| 7 | 🔔 Web Push | Thông báo tự động theo mốc 30/14/7/3/1/0 ngày |
| 8 | 🤖 Telegram Bot | Gửi cảnh báo song song qua Telegram |
| 9 | 📊 Cost Analytics | Thống kê chi phí theo tháng/năm/khách |
| 10 | 💾 Export/Import | Backup và khôi phục dữ liệu JSON |
| 11 | ⚙️ Settings | Cấu hình kênh thông báo Push/Telegram |
| 12 | 🔐 Authentication | Login 2FA (Password + OTP email), session tự động |
| 13 | 👤 Account | Đổi mật khẩu, đổi email, quản lý tài khoản |

### Phase 9 — ✅ Done

| # | Tính năng | Mô tả |
| --- | --- | --- |
| 14 | 📲 PWA Install Banner | Custom install prompt cho Android/PC |
| 15 | 🔢 Badge API | Số thông báo trên app icon |
| 16 | 🔐 Login Audit | Ghi log đăng nhập, phát hiện thiết bị mới |
| 17 | ✉️ Email Alert | Gmail SMTP cảnh báo khi login từ thiết bị lạ |
| 18 | 📦 Archive | Lưu trữ dịch vụ, bộ lọc, confirm dialog |

---

## 🗺️ Roadmap

Xem chi tiết tại [`docs/TRACK_BLUEPRINT.md`](docs/TRACK_BLUEPRINT.md)

| Phase | Nội dung | Trạng thái |
| --- | --- | --- |
| Phase 0 | Planning & Documentation | ✅ Hoàn tất |
| Phase 1 | Foundation (Vite + Tailwind + Router) | ✅ Hoàn tất |
| Phase 2 | Database + API | ✅ Hoàn tất |
| Phase 3 | Core UI (Dashboard, CRUD, Search) | ✅ Hoàn tất |
| Phase 4 | Advanced (Analytics, Export, Settings) | ✅ Hoàn tất |
| Phase 5 | Auth + Trash + Account | ✅ Hoàn tất |
| Phase 6 | Notifications (Push + Telegram + Cron) | ✅ Hoàn tất |
| Phase 7 | Polish & Deploy | ✅ Hoàn tất |
| Phase 8 | User Authentication & Account | ✅ Hoàn tất |
| Phase 9 | PWA, Login Audit, Archive, Bug Fixes | ✅ Hoàn tất |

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
| ADR-007 | 2FA (Password + OTP) | Bảo mật cao, chống truy cập trái phép |
| ADR-008 | Custom SMTP (Gmail) | Bỏ giới hạn 2 emails/giờ của Supabase free plan |

---

## 🌐 Deployment Alternatives

Ngoài Vercel + Supabase, dự án hỗ trợ nhiều nền tảng khác:

| Platform | Cost | Difficulty |
|----------|------|------------|
| **Vercel** (default) | $0 | Easy |
| **Netlify** | $0 | Easy |
| **Cloudflare Pages** | $0 | Medium |
| **Railway** | $5+ | Easy |
| **Render** | $0-7 | Easy |
| **Docker** (self-hosted) | $0* | Medium |
| **VPS** (manual) | $3+ | Hard |

👉 See [docs/DEPLOY_ALTERNATIVES.md](docs/DEPLOY_ALTERNATIVES.md) for full guides.

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

```bash
# Fork → Clone → Branch → Code → PR
git checkout -b feature/your-feature
```

---

## 📄 License

[MIT](LICENSE) — Free to use, modify, and distribute.

---

<p align="center">
  Made with ❤️ for managing renewals without stress.
  <br>
  <a href="https://github.com/ktlylk/sharerenewalreminder">⭐ Star on GitHub</a> · <a href="CONTRIBUTING.md">Contribute</a> · <a href="docs/DEPLOY_ALTERNATIVES.md">Deploy</a>
</p>
