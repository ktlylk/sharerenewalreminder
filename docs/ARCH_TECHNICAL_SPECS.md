# ARCH_TECHNICAL_SPECS — Đặc tả kỹ thuật

## Architecture: Page/View/State Model

Dự án áp dụng kiến trúc **Page/View/State** từ [vanilla-starter](https://github.com/remarcmij/vanilla-starter):

| Layer | Trách nhiệm | Folder |
|-------|-------------|--------|
| **Page** | Logic, state, events, fetch data | `src/pages/` |
| **View** | Tạo & cập nhật DOM | `src/views/` |
| **State** | Object immutable, spread update | Trong Page |
| **Fetcher** | Supabase API calls | `src/fetchers/` |

> Chi tiết kiến trúc xem tại `.agent/rules/page-view-state-architecture.md`

## File Structure

```
toolthongbao/
├── index.html                      # SPA entry, <script type="module">
├── package.json
├── vite.config.js
├── vercel.json                     # Cron config
│
├── public/
│   ├── manifest.json               # PWA manifest
│   ├── sw.js                       # Service Worker
│   └── icons/
│
├── src/
│   ├── main.js                     # Entry → loadApp()
│   ├── app.js                      # Router setup, page loading
│   ├── styles.css                  # Tailwind + dual theme (light/dark)
│   ├── shoelace.js                 # Shoelace components registration
│   ├── api.js                      # Supabase client init
│   ├── push.js                     # Web Push subscription
│   ├── icons.js                    # Lucide icon helper
│   ├── reminder.js                 # Reminder level calculator
│   │
│   ├── pages/                      # Page functions (logic + state)
│   │   ├── dashboardPage.js
│   │   ├── renewalFormPage.js
│   │   ├── renewalDetailPage.js
│   │   ├── analyticsPage.js
│   │   ├── analyticsDetailPage.js
│   │   ├── trashPage.js
│   │   └── settingsPage.js
│   │
│   ├── views/                      # View functions (DOM only)
│   │   ├── dashboardView.js
│   │   ├── renewalListView.js
│   │   ├── renewalCardView.js
│   │   ├── renewalDetailView.js
│   │   ├── renewalFormView.js
│   │   ├── renewFormView.js
│   │   ├── historyView.js
│   │   ├── analyticsView.js
│   │   ├── analyticsDetailView.js
│   │   ├── trashView.js                 # Trash Bin UI component
│   │   ├── settingsView.js
│   │   ├── navView.js
│   │   ├── topbarView.js              # Global topbar + breadcrumb
│   │   ├── breadcrumbView.js           # Dynamic breadcrumb from URL path
│   │   └── modalView.js
│   │
│   ├── fetchers/                   # Supabase data fetching
│   │   ├── renewalsFetcher.js
│   │   ├── historyFetcher.js
│   │   ├── analyticsFetcher.js
│   │   ├── auditFetcher.js
│   │   └── settingsFetcher.js
│   │
│   └── lib/                        # Shared utilities
│       ├── theme.js                # Light/Dark mode toggle
│       ├── router.js               # History API SPA router
│       ├── confirmDialog.js        # Shoelace confirm dialogs
│       ├── toast.js                # Toast notifications
│       ├── formatDate.js
│       ├── formatCurrency.js
│       └── filterPersistence.js    # Session storage for filters
│
├── api/                            # Vercel Serverless Functions
│   ├── renewals.js
│   ├── renewals/[id]/history.js
│   ├── analytics.js
│   ├── push/subscribe.js
│   ├── settings.js
│   └── cron/check-renewals.js
│
├── supabase/
│   ├── schema.sql
│   └── migrations/
│       └── add_deleted_at.sql      # Trash Bin migration
│
├── scripts/
│   └── seed.js                     # 🌱 Seed script (random data generator)
│
└── docs/                           # Documentation
```

## Tech Specs

| Spec | Value |
|------|-------|
| Node.js | >= 18 |
| Build | Vite 5+ |
| Architecture | Page/View/State (vanilla-starter) |
| CSS | Tailwind CSS v4 + dual theme (light/dark) |
| Icons | Lucide Icons (SVG inline) |
| Components | Shoelace (Web Components) |
| Module | ES Modules (`import/export`) |
| State | Immutable (spread operator) |
| API | JSON `{ data, error }` |
| Router | History API (`pushState` / `popstate`) |
| Date | Native Date, ISO 8601 |
| Currency | VND (Integer) |
| Locale | vi-VN |

## Dependencies

```json
{
    "dependencies": {
        "@supabase/supabase-js": "^2.x",
        "@shoelace-style/shoelace": "^2.x",
        "lucide": "^0.x"
    },
    "devDependencies": {
        "vite": "^5.x",
        "tailwindcss": "^4.x",
        "@tailwindcss/vite": "^4.x",
        "web-push": "^3.x",
        "dotenv": "^17.x"
    }
}
```
