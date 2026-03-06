# 📁 Cấu trúc thư mục — Renewal Reminder

```
renewreminder/
├── 📄 index.html                          # SPA entry HTML
├── 📄 vite.config.js                      # Vite configuration
├── 📄 vitest.config.js                    # Vitest test config
├── 📄 vercel.json                         # Vercel: cron, rewrites
├── 📄 package.json                        # Dependencies & scripts
├── 📄 README.md                           # Hướng dẫn setup & overview
├── 📄 STRUCTURE.md                        # File này
│
├── 🌐 api/                                # ── Vercel Serverless Functions ──
│   ├── _lib/                              # Internal libraries
│   │   └── supabaseAdmin.js               # Supabase client (service_role)
│   ├── _middleware/                        # Shared middleware
│   │   └── auth.js                        # JWT auth + CORS headers
│   ├── auth/                              # Authentication routes
│   │   ├── change-email.js                # POST: đổi email
│   │   ├── change-password.js             # POST: đổi mật khẩu
│   │   └── login-log.js                   # POST: ghi log login + GET: history
│   ├── cron/
│   │   └── check-renewals.js              # Cron 8h VN: check & notify + auto-purge
│   ├── notify/
│   │   └── push.js                        # Send push notification
│   ├── push/
│   │   └── subscribe.js                   # Push subscription management
│   ├── renewals/
│   │   └── [id]/history.js                # Renewal history (renew action)
│   ├── telegram/
│   │   └── test.js                        # Telegram test message
│   ├── analytics.js                       # GET: cost analytics by customer/type/year
│   ├── notifications.js                   # GET: notification alerts for dashboard
│   ├── renewals.js                        # CRUD: GET/POST/PUT/DELETE renewals
│   └── settings.js                        # GET/PUT: app settings
│
├── 📱 src/                                # ── Frontend Source Code ──
│   ├── pages/                             # Logic + State Management
│   │   ├── accountPage.js                 # Tài khoản (đổi MK, email, login history)
│   │   ├── analyticsPage.js               # Thống kê chi phí
│   │   ├── analyticsDetailPage.js         # Drilldown KH/NCC
│   │   ├── dashboardPage.js               # Dashboard chính
│   │   ├── loginPage.js                   # Đăng nhập 2FA
│   │   ├── renewalDetailPage.js           # Chi tiết dịch vụ
│   │   ├── renewalFormPage.js             # Thêm/sửa dịch vụ
│   │   ├── settingsPage.js                # Cài đặt ứng dụng
│   │   └── trashPage.js                   # Thùng rác
│   ├── views/                             # UI Rendering + DOM
│   │   ├── accountView.js                 # UI tài khoản + login history timeline
│   │   ├── analyticsView.js               # UI thống kê (charts, tables)
│   │   ├── analyticsDetailView.js         # UI drilldown
│   │   ├── breadcrumbView.js              # Dynamic breadcrumb
│   │   ├── dashboardView.js               # UI dashboard (stat cards, filters)
│   │   ├── historyView.js                 # Bảng lịch sử gia hạn
│   │   ├── loginView.js                   # UI login (2-step: password → OTP)
│   │   ├── navView.js                     # Sidebar + bottom nav
│   │   ├── notificationDropdown.js        # Dropdown thông báo
│   │   ├── renewalCardView.js             # Card dịch vụ
│   │   ├── renewalDetailView.js           # UI chi tiết + audit log
│   │   ├── renewalFormView.js             # Form thêm/sửa
│   │   ├── renewalListView.js             # Grouped list + pagination
│   │   ├── renewFormView.js               # Modal gia hạn
│   │   ├── settingsView.js                # UI cài đặt
│   │   ├── topbarView.js                  # Header: breadcrumb + actions
│   │   └── trashView.js                   # UI thùng rác
│   ├── fetchers/                          # Data Layer (Supabase Calls)
│   │   ├── analyticsFetcher.js            # Analytics queries
│   │   ├── auditFetcher.js                # Audit log queries
│   │   ├── historyFetcher.js              # Renewal history + renew action
│   │   ├── notificationFetcher.js         # Alert count queries
│   │   ├── renewalsFetcher.js             # CRUD + archive + soft delete
│   │   └── settingsFetcher.js             # Settings get/set
│   ├── lib/                               # Utilities & Shared Logic
│   │   ├── authGuard.js                   # Route protection
│   │   ├── authState.js                   # Auth state + logLoginAttempt
│   │   ├── confirmDialog.js               # Shoelace confirm/archive dialogs
│   │   ├── filterPersistence.js           # sessionStorage filter state
│   │   ├── formatCurrency.js              # VND formatting
│   │   ├── formatDate.js                  # Date formatting helpers
│   │   ├── installPrompt.js               # PWA install banner
│   │   ├── router.js                      # History API SPA router
│   │   ├── theme.js                       # Dark/Light mode toggle
│   │   └── toast.js                       # Toast notification helper
│   ├── __tests__/                         # Unit Tests (Vitest)
│   │   └── reminder.test.js               # Reminder level tests
│   ├── main.js                            # Entry point
│   ├── app.js                             # App shell + route registration
│   ├── api.js                             # Supabase client (anon key)
│   ├── reminder.js                        # Urgency calculator (7 levels)
│   ├── push.js                            # Web Push subscription manager
│   ├── shoelace.js                        # Shoelace component imports
│   ├── icons.js                           # Lucide icon helpers + type mapping
│   └── styles.css                         # Design system (3700+ lines CSS)
│
├── 🌍 public/                             # ── Static Assets ──
│   ├── icons/                             # PWA icons (192x192, 512x512)
│   ├── favicon.png                        # Favicon
│   ├── manifest.json                      # PWA manifest
│   └── sw.js                              # Service Worker (push + cache)
│
├── 🌱 scripts/                            # ── Dev Scripts ──
│   ├── seed.js                            # Seed data (20 items, heavy hitters)
│   ├── test-push.js                       # Test push notification
│   └── test-cron.js                       # Test cron job simulation
│
├── 🗄️ supabase/
│   └── schema.sql                         # Database schema (7 tables)
│
├── 📚 docs/                               # ── Documentation (20+ files) ──
│   ├── CORE_*.md                          # Features, Architecture, Database, State
│   ├── ARCH_*.md                          # Integrations, Technical Specs
│   ├── MODULE_*.md                        # Notification, Renewal modules
│   ├── GOV_*.md                           # Coding Standards, UX Guidelines
│   ├── OPS_*.md                           # Deployment, Testing
│   ├── TRACK_*.md                         # Changelog, Status, Decisions, Blueprint
│   ├── REF_*.md                           # Database Comparison, Handover
│   ├── User Authentication/               # Auth module docs (8 files)
│   └── Trash Bin/                         # Trash feature docs (4 files)
│
├── 🔧 .agent/                             # ── Development Configuration ──
│   ├── README.md                          # Project context
│   ├── rules/                             # Coding rules
│   ├── workflows/                         # Development workflows
│   └── skills/                            # Development skills
│
├── 📦 .env.example                        # Environment template
├── 🔒 .env                               # Local env (gitignored)
└── 🔒 .env.vercel                         # Vercel env vars
```

## Quy ước đặt tên

| Pattern | Ví dụ | Mô tả |
|---------|-------|-------|
| `xxxPage.js` | `dashboardPage.js` | Logic, state, data fetching |
| `xxxView.js` | `dashboardView.js` | UI rendering, DOM manipulation |
| `xxxFetcher.js` | `renewalsFetcher.js` | Supabase queries, data layer |
| `CORE_*.md` | `CORE_FEATURES.md` | Core project documentation |
| `TRACK_*.md` | `TRACK_CHANGELOG.md` | Progress tracking |

## Database Tables (7)

| Table | Mô tả |
|-------|-------|
| `renewals` | Danh sách dịch vụ (hosting, domain, SSL...) |
| `renewal_history` | Lịch sử gia hạn |
| `audit_log` | Nhật ký thay đổi (JSONB diff) |
| `push_subscriptions` | Web Push subscriptions |
| `notification_log` | Log thông báo đã gửi |
| `settings` | Cấu hình ứng dụng |
| `login_logs` | Log đăng nhập + phát hiện thiết bị mới |
