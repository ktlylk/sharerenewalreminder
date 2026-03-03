# TRACK_BLUEPRINT — Roadmap thực thi dự án

> Cập nhật: **03/03/2026** | Trạng thái: **Phase 8 ✅ — User Authentication & Account hoàn tất**

---

## Phase 1: Foundation (Khởi tạo project)

- [x] **1.1** Init Vite project (`npx create-vite`)
- [x] **1.2** Cài dependencies
  - `@supabase/supabase-js`, `@shoelace-style/shoelace`, `lucide`
  - `tailwindcss`, `@tailwindcss/vite`, `web-push` (dev)
- [x] **1.3** Setup Tailwind CSS v4 + `@theme` (colors, fonts)
- [x] **1.4** Setup Shoelace (register, dark theme)
- [x] **1.5** Tạo folder structure: `pages/`, `views/`, `fetchers/`, `lib/`
- [x] **1.6** Setup PWA: `manifest.json`, icons, `sw.js` placeholder
- [x] **1.7** Setup SPA router (History API clean URLs) + bottom nav
- [x] **1.8** Vercel config: `vercel.json` (cron + routes)

**Output**: App skeleton chạy được trên `localhost`, navigate giữa các page trống.

---

## Phase 2: Database + API Layer

- [x] **2.1** Viết `supabase/schema.sql` (5 tables)
- [x] **2.2** Setup Supabase client (`src/api.js`)
- [x] **2.3** API routes — CRUD renewals (`api/renewals.js`)
- [x] **2.4** API routes — History (`api/renewals/[id]/history.js`)
- [x] **2.5** API routes — Analytics (`api/analytics.js`)
- [x] **2.6** API routes — Settings (`api/settings.js`)
- [x] **2.7** Fetchers: `renewalsFetcher.js`, `historyFetcher.js`, `analyticsFetcher.js`, `settingsFetcher.js`

**Output**: CRUD hoạt động qua API, data lưu Supabase.

---

## Phase 3: Core UI

- [x] **3.1** Dashboard Page — stat cards + renewal list
- [x] **3.2** Renewal Card View — icon, badge, countdown, actions
- [x] **3.3** Renewal Form Page — add/edit modal (Shoelace inputs)
- [x] **3.4** Search & Filter — text search, type chips, sort
- [x] **3.5** Renew Modal — gia hạn action + update expiry
- [x] **3.6** History View — bảng lịch sử gia hạn
- [x] **3.7** Renewal Detail Page — info grid, history table, action buttons
- [x] **3.8** UX Upgrades — Shoelace delete dialog, form validation, responsive mobile, sort persistence

**Output**: CRUD đầy đủ trên UI, có tìm kiếm, lọc, gia hạn, xem lịch sử, detail page.

---

## Phase 4: Pagination & Advanced UI

- [x] **4.1** Thêm Pagination (10 items/page) với Shoelace hoặc custom HTML
- [x] **4.2** Thêm Status Filter (All, Overdue, Expiring, Safe)
- [x] **4.3** Refactor danh sách: Grouping -> Flattening -> Pagination (Đảm bảo group logic đúng qua các page)
- [x] **4.4** Component hóa và refactor Filter UI (flex container, label có icon, unified chip design)

**Output**: Dashboard hỗ trợ dữ liệu lớn với phân trang mượt mà và bộ lọc trực quan.

---

## Phase 5: Advanced Features

- [x] **5.1** Analytics Page — stat cards + Chart.js (doughnut, bar) + tables (customer, year/YoY)
- [x] **5.2** Settings Page — theme, app info, notification config
- [x] **5.3** Export/Import — JSON backup/restore
- [x] **5.4** Reminder level calculator (`src/reminder.js`) — đã hoàn thành từ Phase 3
- [x] **5.5** Clear Filters button — nút xóa bộ lọc hiện khi filter/sort khác mặc định
- [x] **5.6** Sort-aware grouping — chỉ gom nhóm urgency khi sort = "Gấp nhất"
- [x] **5.7** Analytics: bảng "Theo nhà cung cấp" (provider) — phân trang 10 items/page
- [x] **5.8** Analytics: animated counter cho stat cards (countUp 800ms)
- [x] **5.9** Analytics: card "Chi phí sắp tới" (30 ngày)
- [x] **5.10** Dashboard stat card click-through → filter tương ứng
- [ ] **5.11** Analytics: export báo cáo PNG/PDF
- [x] **5.12** Time Filter — dropdown khoảng thời gian (Analytics + Dashboard)
- [x] **5.13** Drilldown pages — click KH/NCC → chi tiết dịch vụ
- [x] **5.14** Charts layout — Doughnut + Bar 2 cột, Line trend full-width riêng biệt
- [x] **5.15** Phân trang bảng KH/NCC (thay "Xem thêm / Thu gọn")
- [x] **5.16** Cost-bar tính tỷ lệ % trên tổng chi phí
- [x] **5.17** SVG icons thay emoji ký tự + combobox z-index fix
- [x] **5.18** Router migration — hash `#/` → History API `pushState` clean URLs
- [x] **5.19** Breadcrumb component — dynamic breadcrumb trail trong topbar
- [x] **5.20** Global topbar chuẩn hoá — breadcrumb + theme toggle + add button
- [x] **5.21** Trash Bin (Thùng rác) — Soft delete 45 ngày, restore, permanent delete, empty trash, auto-purge cron

**Output**: Thống kê chi phí, cấu hình app, backup data, UX polish.

---

## Phase 6: Notification System

- [x] **6.1** PWA Setup — `manifest.json`, `sw.js`, icons (192/512), favicon
- [x] **6.2** Web Push subscribe (`src/push.js`) — Supabase client trực tiếp
- [x] **6.3** Service Worker push handler (`public/sw.js`) — notification click navigate
- [x] **6.4** Cron job — check renewals + send Push + Telegram + dedup + log cleanup
- [x] **6.5** Telegram Bot integration — `api/lib/telegram.js` (retry + rate limit)
- [x] **6.6** Settings UI — push toggle, Telegram config, test button
- [x] **6.7** Dashboard badge — nav alert count (renewals ≤30 ngày)
- [x] **6.8** RLS policy — `push_subscriptions` security
- [x] **6.9** Testing scripts — `test-push.js`, `test-cron.js`
- [x] **6.10** Deployment guide — `docs/DEPLOY_VERCEL.md`

**Output**: Push + Telegram gửi tự động mỗi sáng 8h. Dashboard badge cảnh báo. ✅

---

## Phase 7: Polish & Deploy

- [x] **7.1** Responsive testing (375px, 768px, 1280px)
- [x] **7.2** Dark theme polish
- [x] **7.3** Lighthouse PWA audit (target ≥ 90)
- [x] **7.4** Deploy Vercel + set env vars
- [x] **7.5** Setup Supabase production (schema SQL)
- [x] **7.6** Setup Telegram Bot production
- [x] **7.7** Test PWA install (iOS Safari, Android Chrome)
- [x] **7.8** Manual test toàn bộ flows

**Output**: App live trên Vercel, cài được trên điện thoại. ✅

---

## Phase 8: User Authentication & Account ✅

- [x] **8.1** Auth state management — `authState.js` (signIn 2-step, verifyOtp, signOut, suppress events)
- [x] **8.2** Auth guard — `authGuard.js` (route protection, redirect logic)
- [x] **8.3** API JWT middleware — `api/lib/auth.js` (Bearer token verification)
- [x] **8.4** Login page — `loginPage.js` + `loginView.js` (2-step: credentials → OTP)
- [x] **8.5** Account page — `accountPage.js` + `accountView.js` (tách từ Settings)
- [x] **8.6** Password change 2-step — verify current → enter new + confirm
- [x] **8.7** Email change — gửi link xác minh qua Supabase
- [x] **8.8** Password visibility toggle (login + account pages)
- [x] **8.9** Light mode mặc định + collapsible settings sections
- [x] **8.10** Navigation update — thêm "Tài khoản" (5 items)
- [x] **8.11** Auth state late-subscriber fix (`onAuthChange` fire ngay)

**Output**: App yêu cầu đăng nhập, 2FA qua email, quản lý tài khoản đầy đủ. ✅

---

## Ước tính thời gian

| Phase | Thời gian |
|-------|-----------|
| Phase 1: Foundation | ~2-3h |
| Phase 2: Database + API | ~2-3h |
| Phase 3: Core UI | ~4-5h |
| Phase 4: Pagination + UI | ~2h |
| Phase 5: Advanced | ~2-3h |
| Phase 6: Notifications | ~3-4h |
| Phase 7: Polish + Deploy | ~2-3h |
| Phase 8: Auth + Account | ~3-4h |
| **Tổng** | **~20-27h** |

## Thứ tự ưu tiên

```text
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 6 → Phase 5 → Phase 7 → Phase 8
(Found)   (Data)    (UI)      (Page)    (Notify)  (Advance) (Deploy)  (Auth)
```

> Phase 6 (Notifications) nên làm trước Phase 5 (Advanced) vì đây là tính năng cốt lõi của app.
