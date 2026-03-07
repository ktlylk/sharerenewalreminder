# 📁 Project Structure — Renewal Reminder

🇻🇳 [Tiếng Việt](STRUCTURE.vi.md)

```
renewreminder/
├── 📄 index.html                          # SPA entry HTML
├── 📄 vite.config.js                      # Vite configuration
├── 📄 vitest.config.js                    # Vitest test config
├── 📄 vercel.json                         # Vercel: cron, rewrites
├── 📄 package.json                        # Dependencies & scripts
├── 📄 README.md                           # Setup guide & overview (EN)
├── 📄 README.vi.md                        # Setup guide & overview (VI)
├── 📄 STRUCTURE.md                        # This file (EN)
├── 📄 STRUCTURE.vi.md                     # Project structure (VI)
│
├── 🌐 api/                                # ── Vercel Serverless Functions ──
│   ├── _lib/                              # Internal libraries
│   │   └── supabaseAdmin.js               # Supabase client (service_role)
│   ├── _middleware/                        # Shared middleware
│   │   └── auth.js                        # JWT auth + CORS headers
│   ├── auth/                              # Authentication routes
│   │   ├── change-email.js                # POST: change email
│   │   ├── change-password.js             # POST: change password
│   │   └── login-log.js                   # POST: log login + GET: history
│   ├── cron/
│   │   └── check-renewals.js              # Cron 8 AM daily: check & notify + auto-purge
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
│   │   ├── accountPage.js                 # Account (change password, email, login history)
│   │   ├── analyticsPage.js               # Cost analytics
│   │   ├── analyticsDetailPage.js         # Drilldown by customer/provider
│   │   ├── dashboardPage.js               # Main dashboard
│   │   ├── loginPage.js                   # 2FA login
│   │   ├── renewalDetailPage.js           # Service details
│   │   ├── renewalFormPage.js             # Add/edit service
│   │   ├── settingsPage.js                # App settings
│   │   └── trashPage.js                   # Trash bin
│   ├── views/                             # UI Rendering + DOM
│   │   ├── accountView.js                 # Account UI + login history timeline
│   │   ├── analyticsView.js               # Analytics UI (charts, tables)
│   │   ├── analyticsDetailView.js         # Drilldown UI
│   │   ├── breadcrumbView.js              # Dynamic breadcrumb
│   │   ├── dashboardView.js               # Dashboard UI (stat cards, filters)
│   │   ├── historyView.js                 # Renewal history table
│   │   ├── loginView.js                   # Login UI (2-step: password → OTP)
│   │   ├── navView.js                     # Sidebar + bottom nav
│   │   ├── notificationDropdown.js        # Notification dropdown
│   │   ├── renewalCardView.js             # Service card
│   │   ├── renewalDetailView.js           # Detail UI + audit log
│   │   ├── renewalFormView.js             # Add/edit form
│   │   ├── renewalListView.js             # Grouped list + pagination
│   │   ├── renewFormView.js               # Renewal modal
│   │   ├── settingsView.js                # Settings UI
│   │   ├── topbarView.js                  # Header: breadcrumb + actions
│   │   └── trashView.js                   # Trash bin UI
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
├── 📚 docs-public/                        # ── Public Documentation ──
│   ├── ARCHITECTURE.md                    # System architecture & tech stack (EN)
│   ├── DATABASE.md                        # Database schema & ER diagram (EN)
│   ├── DEPLOYMENT.md                      # Deploy guide (Vercel + alternatives) (EN)
│   ├── FEATURES.md                        # Feature overview — 18 features (EN)
│   └── vi/                                # Vietnamese translations
│       ├── ARCHITECTURE.md
│       ├── DATABASE.md
│       ├── DEPLOYMENT.md
│       └── FEATURES.md
│
├── 📦 .env.example                        # Environment template
├── 🔒 .env                               # Local env (gitignored)
└── 🔒 .env.vercel                         # Vercel env vars
```

## Naming Conventions

| Pattern | Example | Description |
|---------|---------|-------------|
| `xxxPage.js` | `dashboardPage.js` | Logic, state, data fetching |
| `xxxView.js` | `dashboardView.js` | UI rendering, DOM manipulation |
| `xxxFetcher.js` | `renewalsFetcher.js` | Supabase queries, data layer |
| `docs-public/*.md` | `FEATURES.md` | Public documentation |

## Database Tables (7)

| Table | Description |
|-------|-------------|
| `renewals` | Service list (hosting, domain, SSL...) |
| `renewal_history` | Renewal history |
| `audit_log` | Change log (JSONB diff) |
| `push_subscriptions` | Web Push subscriptions |
| `notification_log` | Sent notification log |
| `settings` | Application settings |
| `login_logs` | Login log + new device detection |
