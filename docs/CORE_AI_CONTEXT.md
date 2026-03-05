# CORE_AI_CONTEXT — AI Agent Context

> Tài liệu này cung cấp context cho AI Agent khi làm việc với dự án Renewal Reminder.

## Dự án là gì?

PWA quản lý gia hạn hosting/domain/SSL, gửi thông báo qua Web Push + Telegram. Deploy trên Vercel (free) + Supabase PostgreSQL (Singapore).

## Architecture

**Page/View/State Model** (từ [vanilla-starter](https://github.com/remarcmij/vanilla-starter)):

- **Page** = logic + state + events (trong `src/pages/`)
- **View** = DOM render + update (trong `src/views/`)
- **State** = immutable object (spread update)
- **Fetcher** = Supabase API calls (trong `src/fetchers/`)

> Chi tiết: `.agent/rules/page-view-state-architecture.md`

## Tech Stack Summary

- **Frontend**: Vite + Vanilla JS (không dùng React/Vue)
- **CSS**: Tailwind CSS v4 (utility-first)
- **Icons**: Lucide Icons (SVG inline, KHÔNG dùng emoji/ký tự)
- **Charts**: Chart.js (tree-shaken: Bar, Doughnut, Line)
- **Components**: Shoelace (Web Components: `sl-button`, `sl-dialog`, `sl-input`...)
- **Backend**: Vercel Serverless Functions (`/api` directory)
- **Database**: Supabase PostgreSQL (JS client: `@supabase/supabase-js`)
- **Push**: `web-push` npm package (VAPID protocol)
- **Telegram**: Direct HTTP calls to `api.telegram.org`
- **Cron**: Vercel Cron (`vercel.json`)

## Quy ước code

- **Language**: Vietnamese cho UI text, English cho code (variable names, comments)
- **Module pattern**: ES Modules (`import/export`)
- **Styling**: Tailwind CSS v4 utility classes, dual theme (light default + dark toggle)
- **Theme**: `src/lib/theme.js` — `initTheme()`, `toggleTheme()`, `getTheme()`, localStorage persist, **default = light**
- **Icons**: Lucide SVG icons, KHÔNG bao giờ dùng emoji/ký tự làm icon
- **Components**: Dùng Shoelace Web Components (`sl-*`) cho form, modal, badge
- **API format**: REST, JSON response `{ data, error }`
- **Date format**: ISO 8601 (`YYYY-MM-DD`)
- **Currency**: VND (Integer, không thập phân)

## Khi viết code, Agent cần lưu ý

1. **Không dùng framework** — chỉ Vanilla JS, DOM manipulation trực tiếp
2. **Supabase client** — dùng `@supabase/supabase-js`, không viết raw SQL ở frontend
3. **API routes** — đặt trong `/api`, mỗi file = 1 endpoint, **tất cả yêu cầu JWT auth** (middleware `api/lib/auth.js`)
4. **Environment variables** — `.env` chứa `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_VAPID_PUBLIC_KEY`. Server-only: `SUPABASE_SERVICE_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
5. **Service Worker** — xử lý push events, cache static assets
6. **Responsive** — mobile-first, test trên 375px viewport
7. **Env vars** — `.env` chứa `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`, cần restart Vite sau khi thay đổi
8. **Delete** — dùng `showDeleteConfirm()` (Shoelace Dialog), KHÔNG dùng `confirm()` browser
9. **Persistence** — Sort/Filter type/status lưu `sessionStorage('rr_dashboard_state')`, Theme lưu `localStorage('theme')`
10. **Validation** — Form dùng Shoelace `helpText` + `data-user-invalid` attribute, auto-clear on input
11. **Pagination** — Gom nhóm theo urgency (Quá hạn -> An toàn) TRƯỚC khi slice theo `currentPage` x `pageSize = 10`
12. **Analytics cost-bar** — Tính `cost / totalCost` (% tổng), KHÔNG dùng `cost / maxCost`
13. **Analytics drilldown** — Click KH/NCC trong bảng → `/analytics/customer/:name` hoặc `/analytics/provider/:name`
14. **Analytics pagination** — Bảng KH/NCC hiển thị 10 items/page, pagination controls bên dưới
15. **Router** — History API (`pushState`/`popstate`), KHÔNG dùng hash routing. Navigation qua `navigate('/path')` từ `src/lib/router.js`
16. **Breadcrumb** — `breadcrumbView.js` tự sinh từ URL path. Pages dispatch `breadcrumb:title` custom event để update label động (VD: UUID → tên dịch vụ)
17. **Trash Bin** — Soft delete dùng `is_active = false` + `deleted_at = NOW()`. Items nằm trong thùng rác 45 ngày trước khi bị auto-purge bởi Vercel Cron
18. **Delete dialogs** — 3 loại: `showDeleteConfirm()` (warning, "Chuyển vào thùng rác"), `showPermanentDeleteConfirm()` (danger), `showEmptyTrashConfirm(count)` (danger)
19. **Trash page** — Route `/trash`, component `trashPage.js` + `trashView.js`. Fetcher: `fetchTrashedRenewals()`, `restoreRenewal()`, `hardDeleteRenewal()`, `emptyTrash()`
20. **Cron auto-purge** — `/api/cron/check-renewals.js` chạy hàng ngày: gửi Push + Telegram, purge trash >45d, cleanup logs >90d
21. **Push subscription** — Lưu trực tiếp qua Supabase client (`push.js`), KHÔNG dùng `/api/push/subscribe` route (Vite dev không hỗ trợ)
22. **Telegram test** — Gọi trực tiếp Telegram API từ browser, KHÔNG qua Vercel function
23. **Dashboard badge** — `app.js` fetch count renewals ≤30 ngày qua Supabase, truyền `alertCount` cho `navView`
24. **VAPID env var** — Cron job dùng `VITE_VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY` (fallback)
25. **RLS** — `push_subscriptions`: anon chỉ insert/delete, service_role full. Cron dùng service_role để đọc all subscriptions
26. **Auth** — `authState.js` quản lý login 2-step (credentials → OTP), suppress events ngăn redirect sai. `onAuthChange()` fire ngay với current state khi đăng ký (fix late-subscriber miss)
27. **Auth guard** — `authGuard.js`: `/login` = public, tất cả route khác = protected. Redirect chéo (login→dashboard, protected→login)
28. **Account page** — Route `/account`, component `accountPage.js` + `accountView.js`. Đổi mật khẩu 2-step (verify → change), đổi email, đăng xuất
29. **Collapsible settings** — Các sections trong Settings có chevron toggle, state qua `data-collapsed` attribute + CSS `.collapsed`
30. **Navigation** — 5 items: Dashboard, Analytics, Thùng rác, Cài đặt, Tài khoản
31. **Security toggles** — Settings > Bảo mật nâng cao: 2FA toggle (`two_factor_enabled`) + SMTP toggle (`smtp_enabled`). Mặc định TẮT. Callout ưu/nhược điểm khi bật/tắt
32. **SMTP credentials** — Ưu tiên: Database (`settings` key `smtp_credentials`) > env vars (`SMTP_USER`/`SMTP_PASS`). User cấu hình qua Settings UI, không cần Vercel Dashboard
33. **SMTP test** — `POST /api/auth/smtp-test` (JWT required). Đọc credentials từ DB fallback env. Email template dùng inline SVG (Lucide paths), KHÔNG dùng emoji

## Docs navigation

| Prefix | Mô tả |
|---|---|
| `CORE_` | Nền tảng (project, architecture, database) |
| `ARCH_` | Chi tiết kỹ thuật (integrations, specs) |
| `MODULE_` | Các module chức năng (notification, renewal) |
| `GOV_` | Quy chuẩn (coding standards, UX guidelines) |
| `OPS_` | Vận hành (deployment, testing) |
| `REF_` | Tài liệu tham khảo |
| `TRACK_` | Theo dõi tiến độ (status, changelog, decisions) |
