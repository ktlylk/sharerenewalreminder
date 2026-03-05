# TRACK_STATUS — Trạng thái dự án

> Cập nhật lần cuối: **05/03/2026** | Review lần gần nhất: **05/03/2026** (48/50 — Excellent)

## Phase hiện tại: ✅ Phase 11: Security Settings & SMTP Configuration — Hoàn tất

---

## Progress

### ✅ Planning (Hoàn tất)

- [x] Nghiên cứu yêu cầu & thiết kế kiến trúc
- [x] Chọn tech stack (Vite + Vanilla JS + Supabase + Vercel)
- [x] So sánh database → chọn Supabase Singapore
- [x] Thiết kế data model (5 tables)
- [x] Thiết kế hệ thống notification (Push + Telegram)
- [x] Thiết kế tính năng nâng cao (History, Analytics)

### ✅ Documentation (Hoàn tất)

- [x] Viết documentation chuẩn hóa (20 files, prefix naming)
- [x] CORE_: Project, Architecture, Database, Features, State Machine, AI Context
- [x] ARCH_: Integrations, Technical Specs
- [x] MODULE_: Notification, Renewal
- [x] GOV_: Coding Standards, UX Guidelines
- [x] OPS_: Deployment, Testing
- [x] REF_: Database Comparison, AI Handover
- [x] TRACK_: Status, Changelog, Decisions, Blueprint

### ✅ AI Agent Setup (Hoàn tất)

- [x] Setup 19 Agent Skills (`.agent/skills/`)
- [x] Tạo 8 Agent Rules (`.agent/rules/`)
  - [x] Page/View/State Architecture
  - [x] Component Architecture (mapping Pages/Views/Fetchers)
  - [x] Project Conventions (naming, style, git)
  - [x] Supabase Database (query patterns, key scoping)
  - [x] PWA & Service Worker (manifest, caching, push)
  - [x] Vercel Serverless (API routes, cron, env vars)
  - [x] Security (validation, XSS, secrets)
  - [x] Notification System (VAPID, Telegram, dedup)
- [x] Tạo Agent Context (`.agent/README.md`)
- [x] Tạo 4 Workflows: update-docs, fixbug, code-review, project-review

### ✅ Architecture Decisions (Hoàn tất)

- [x] ADR-001: PWA thay vì Native iOS
- [x] ADR-002: Supabase (Singapore) cho low latency VN
- [x] ADR-003: Vercel Free Tier (serverless + cron)
- [x] ADR-004: Dual notification (Push + Telegram)
- [x] ADR-005: Vanilla JS (không React/Vue)
- [x] ADR-006: Tailwind CSS v4 + Lucide Icons + Shoelace
- [x] ADR-007: Dual theme (dark default + light mode toggle)

### ✅ UI Stack Confirmed (Hoàn tất)

- [x] CSS: Tailwind CSS v4 (utility-first, dual theme, responsive)
- [x] Icons: Lucide Icons (SVG inline, không emoji)
- [x] Components: Shoelace (Web Components, Vanilla JS native)
- [x] Architecture: Page/View/State Model (vanilla-starter)

---

### ✅ Execution — Phase 1: Foundation (Hoàn tất)

- [x] Khởi tạo project Vite
- [x] Cài dependencies (Tailwind, Supabase, Shoelace, Lucide)
- [x] Setup Tailwind CSS v4 + @theme colors
- [x] Setup Shoelace components
- [x] Setup Lucide Icons helper
- [x] Setup Light/Dark Mode toggle (localStorage persist)
- [x] SPA router setup (History API, clean URLs) + bottom nav

### ✅ Execution — Phase 2: Database + API (Hoàn tất)

- [x] Viết SQL schema (5 tables) → `supabase/schema.sql`
- [x] Setup Supabase client → `src/api.js` + `.env`
- [x] Build API routes (renewals, history, analytics, settings)
- [x] Build fetcher layer (4 fetchers)
- [x] Setup `vercel.json` (cron + rewrites)
- [x] ✅ Connection test passed

### ✅ Execution — Phase 3: Core UI (Hoàn tất)

- [x] Dashboard (stat cards + renewal list, urgency grouping)
- [x] Renewal Form (add/edit modal, validation, auto-calc period)
- [x] Renewal Card (type icon, status badge, countdown, cost, age, actions)
- [x] Search & Filter (text search, type chips, sort dropdown)
- [x] Renew Modal (gia hạn action, auto-calc new expiry)
- [x] History View (table with renewal history)
- [x] Renewal Detail Page (full info grid, action buttons, history section)
- [x] Card click → navigate to detail page
- [x] Navigation (bottom nav mobile + sidebar desktop)
- [x] CSS Design System (dual theme, responsive, transitions)
- [x] Accessibility (prefers-reduced-motion, focus-visible)
- [x] Skeleton loading states + empty states
- [x] UX Upgrades:
  - [x] Shoelace delete confirmation dialog (thay confirm())
  - [x] Form validation với Vietnamese error messages
  - [x] Responsive mobile ≤480px (card stacking, search stacking)
  - [x] Sort/Filter persistence (sessionStorage)
  - [x] Tổng đã chi field trong Detail View
  - [x] Card spacing/alignment fix

### ✅ Execution — Phase 4: Pagination & Advanced UI (Hoàn tất)

- [x] Status Filter (All, Quá hạn, Sắp hết hạn, An toàn)
- [x] Phân trang (Pagination) 10 items/page
- [x] Gom nhóm (Grouping) trước khi phân trang (giữ nguyên nhóm khi sang trang)
- [x] Gom bộ lọc vào container `.filters-section` (`display: flex`)
- [x] Sử dụng Icon trong Label thay chữ thuần (Lucide icons `package`, `clock`)
- [x] Style filter chips dạng `square-rounded` (8px borderRadius)

### ✅ Execution — Phase 5: Advanced Features (Hoàn tất)

- [x] Analytics Page — Chart.js (doughnut + bar), stat cards, tables (customer, year/YoY)
- [x] Clear Filters button — hiện khi filter/sort khác mặc định
- [x] Sort-aware grouping — flat list khi sort ≠ "Gấp nhất"
- [x] Bảng "Theo nhà cung cấp" (provider) — 12 providers, server icons, phân trang
- [x] Animated counter cho stat cards (countUp effect 800ms)
- [x] Card "Chi phí sắp tới" (30 ngày) — count items + tổng VND
- [x] Dashboard stat card click-through → filter tương ứng
- [x] Time Filter — dropdown khoảng thời gian (Analytics + Dashboard)
- [x] Drilldown pages — click KH/NCC → danh sách dịch vụ chi tiết
- [x] Charts layout — tách Xu hướng 12 tháng full-width, Doughnut + Bar 2 cột
- [x] Phân trang Analytics — bảng KH/NCC 10 items/page (thay "Xem thêm")
- [x] Cost-bar fix — tính tỷ lệ % trên tổng chi phí (không phải max)
- [x] SVG icons — thay emoji ký tự bằng Lucide SVG
- [x] Combobox z-index fix + suggest dropdown background
- [x] Router migration — hash-based (`#/`) → History API (`pushState`/`popstate`) clean URLs
- [x] Breadcrumb component — `breadcrumbView.js` dynamic breadcrumb, thay thế title tĩnh
- [x] Global topbar — tích hợp breadcrumb + theme toggle + add button
- [x] Back button chuẩn hoá — Detail Page dùng `detail-back-btn` giống Analytics
- [x] Settings Page (config, theme) — Toggle Light/Dark mode, UI preview cards
- [x] Export/Import (JSON backup) — Download blob JSON, parse + upsert logic
- [x] Audit Log — JSONB diff tracking, timeline UI, phân trang 10 entries/trang
- [x] Phân trang chi tiết — History (10/trang), Audit log (10/trang), Cost by year (10/trang)
- [x] Truncate ghi chú — `max-width: 200px`, ellipsis, hover expand
- [x] Quarterly YTD Comparison — "So sánh cùng kỳ (Quý I)" so sánh chi phí cùng kỳ quý xua các năm
- [x] Tạm tính label — YêY% kèm "(tạm tính)" cho năm hiện tại trong bảng chi phí theo năm
- [x] Fix stat cards — Dùng `filteredRenewals` để stat cards react với bộ lọc
- [x] Fix time filter — Range-based `[cutoff, upperBound]` thay vì chỉ lower bound
- [x] Seed Script v2 — Heavy hitters, dữ liệu 2026 Q1, audit log, ghi chú dài
- [x] Trash Bin (Thùng rác) — Soft delete 45 ngày, restore, permanent delete, empty trash
  - [x] Database: `deleted_at` column + partial index
  - [x] API: trash listing, soft/hard delete, empty trash
  - [x] Cron: auto-purge `/api/cron/check-renewals.js`
  - [x] UI: `trashView.js` + `trashPage.js` + 250 dòng CSS
  - [x] Navigation: "Thùng rác" trong sidebar/bottom nav
  - [x] Confirm dialogs: soft delete, permanent delete, empty trash
  - [ ] Migration: Chạy `deleted_at` column trên Supabase production

### ✅ Execution — Phase 6: Notifications (Hoàn tất)

- [x] PWA Setup — `manifest.json`, `sw.js`, icons (192/512), favicon
- [x] Web Push subscribe — `src/push.js` (Supabase client trực tiếp)
- [x] Service Worker push handler — `public/sw.js`
- [x] Cron job check renewals + gửi Push + Telegram — `api/cron/check-renewals.js`
- [x] Telegram Bot integration — `api/lib/telegram.js` (retry + rate limit)
- [x] Notification dedup — `notification_log` table + unique constraint
- [x] Settings UI — push toggle, Telegram config, test button
- [x] Dashboard badge — hiển thị count renewals ≤30 ngày trên nav
- [x] RLS policy — `push_subscriptions` (anon insert/delete, service_role full)
- [x] Notification log cleanup — auto dọn logs >90 ngày
- [x] Testing scripts — `test-push.js`, `test-cron.js`
- [x] Deployment guide — `docs/DEPLOY_VERCEL.md`

### 🔍 Verification — Phase 6 (Hoàn tất)

- [x] Test Push notification — subscribe/unsubscribe, nhận notification thật
- [x] Test Telegram notification — gửi thử + cron simulation
- [x] Test cron dry-run — 12 dịch vụ detected, Push + Telegram sent

### ✅ Phase 7: Polish & Deploy (Hoàn tất)

- [x] Responsive testing (375px, 768px, 1280px)
- [x] Dark theme polish (Shoelace fixes, color-scheme, design tokens)
- [x] Lighthouse PWA audit (offline caching, Apple meta, manifest enhanced)
- [x] Production build verified (1930 modules, 0 errors)
- [x] Security meta tags added
- [x] Documentation updated (TRACK_BLUEPRINT, TRACK_STATUS, TRACK_CHANGELOG)
- [ ] Deploy Vercel + set env vars (user action)
- [ ] Setup Supabase production (user action)
- [ ] Test PWA install (iOS + Android) (user action)

### ✅ Phase 8: User Authentication & Account (Hoàn tất)

- [x] Auth state management — `authState.js` (signIn 2-step, verifyOtp, signOut, suppress events)
- [x] Auth guard — `authGuard.js` (route protection, redirect logic)
- [x] API JWT middleware — `api/lib/auth.js` (Bearer token verification)
- [x] Login page — `loginPage.js` + `loginView.js` (2-step: credentials → OTP)
- [x] Account page — `accountPage.js` + `accountView.js` (tách từ Settings)
  - [x] Profile info (email hiển thị)
  - [x] Đổi mật khẩu 2-step (verify → change)
  - [x] Đổi email (gửi link xác minh)
  - [x] Đăng xuất
- [x] Password visibility toggle (login + account)
- [x] Light mode mặc định (thay dark)
- [x] Collapsible settings sections (chevron toggle)
- [x] Navigation: thêm "Tài khoản" (5 items)
- [x] Auth state late-subscriber fix (`onAuthChange` fire ngay khi đăng ký)
- [x] Breadcrumb: `'account' → 'Tài khoản'`
- [x] Phase 1: Foundation (Vite, Tailwind, Shoelace, Lucide)
- [x] Phase 2: Database + API (Supabase, Vercel serverless)
- [x] Phase 3: Core UI (Dashboard, CRUD, Detail, Search/Filter)
- [x] Phase 4: Pagination & Advanced UI
- [x] Phase 5: Advanced Features (Analytics, Audit Log, Trash Bin)
- [x] Phase 6: Notifications (Push + Telegram)
- [x] Phase 7: Polish & Deploy (Responsive, PWA, Security)
- [x] Phase 8: User Authentication & Account

### ✅ Phase 9: PWA Enhancements, Login Audit & Bug Fixes (Hoàn tất)

- [x] PWA Install Banner — custom `beforeinstallprompt` cho Android/PC
- [x] Badge API — `setAppBadge()`/`clearAppBadge()` cho app icon
- [x] Login Audit System
  - [x] Database: `login_logs` table (email, IP, user_agent, device_info, is_new_device)
  - [x] API: `api/auth/login-log.js` (POST log + GET history)
  - [x] Frontend: `logLoginAttempt()` trong `authState.js`
  - [x] Email alert: Gmail SMTP (`nodemailer`) khi thiết bị mới
  - [x] Account page: "Lịch sử đăng nhập" timeline UI
- [x] Archive improvements
  - [x] Confirm dialog (`showArchiveConfirm`) trên Dashboard + Detail
  - [x] Archive button trên Detail Page
  - [x] Custom empty state cho bộ lọc "Lưu trữ"
  - [x] Audit log labels cho archive/unarchive
- [x] Bug fixes
  - [x] XSS vulnerability trong auto-suggest (BUG-01)
  - [x] API analytics input validation (IMP-02)

### ✅ Phase 1-8 (Hoàn tất — xem changelog)

- [x] Phase 1: Foundation (Vite, Tailwind, Shoelace, Lucide)
- [x] Phase 2: Database + API (Supabase, Vercel serverless)
- [x] Phase 3: Core UI (Dashboard, CRUD, Detail, Search/Filter)
- [x] Phase 4: Pagination & Advanced UI
- [x] Phase 5: Advanced Features (Analytics, Audit Log, Trash Bin)
- [x] Phase 6: Notifications (Push + Telegram)
- [x] Phase 7: Polish & Deploy (Responsive, PWA, Security)
- [x] Phase 8: User Authentication & Account

### ✅ Phase 9: PWA Enhancements, Login Audit & Bug Fixes (Hoàn tất)

- [x] PWA Install Banner — custom `beforeinstallprompt` cho Android/PC
- [x] Badge API — `setAppBadge()`/`clearAppBadge()` cho app icon
- [x] Login Audit System
  - [x] Database: `login_logs` table (email, IP, user_agent, device_info, is_new_device)
  - [x] API: `api/auth/login-log.js` (POST log + GET history)
  - [x] Frontend: `logLoginAttempt()` trong `authState.js`
  - [x] Email alert: Gmail SMTP (`nodemailer`) khi thiết bị mới
  - [x] Account page: "Lịch sử đăng nhập" timeline UI
- [x] Archive improvements
  - [x] Confirm dialog (`showArchiveConfirm`) trên Dashboard + Detail
  - [x] Archive button trên Detail Page
  - [x] Custom empty state cho bộ lọc "Lưu trữ"
  - [x] Audit log labels cho archive/unarchive
- [x] Bug fixes
  - [x] XSS vulnerability trong auto-suggest (BUG-01)
  - [x] API analytics input validation (IMP-02)

### ✅ Phase 10: Documentation & UX Enhancements (Hoàn tất)

- [x] User Guide
  - [x] Viết lại toàn bộ `docs/USER_GUIDE.html` (9 phần, 1360+ dòng)
  - [x] Scrollspy navigation — sidebar auto-highlight theo vị trí cuộn
  - [x] Responsive layout, dark/light mode, code blocks, callout boxes
- [x] Floating Help FAB
  - [x] Nút tròn ❓ góc phải dưới (`app.js` + `styles.css`)
  - [x] Mobile: trên bottom-nav | Desktop: góc phải dưới
  - [x] Ẩn trên trang Login
- [x] Bug fix: White screen do Vite cache cũ (`node_modules/.vite`)

### ✅ Phase 11: Security Settings & SMTP Configuration (Hoàn tất)

- [x] Bảo mật nâng cao section trong Settings
  - [x] 2FA toggle (default tắt) — `two_factor_enabled`
  - [x] SMTP toggle (default tắt) — `smtp_enabled`
  - [x] Callout bật/tắt với ưu/nhược điểm
  - [x] Hướng dẫn thiết lập (collapsible)
- [x] SMTP Credentials Form
  - [x] Email Gmail + App Password inputs
  - [x] Lưu vào DB (`settings` key `smtp_credentials`)
  - [x] Load credentials khi mở trang
  - [x] DB ưu tiên > env vars fallback
- [x] Test buttons
  - [x] Nút "Gửi OTP thử" (2FA) — `supabase.auth.signInWithOtp()`
  - [x] Nút "Gửi thử" (SMTP) — `POST /api/auth/smtp-test`
  - [x] Status display (success/error/info) với auto-hide
- [x] API: `api/auth/smtp-test.js` — JWT auth, DB credentials, Nodemailer
- [x] Emoji → Lucide SVG icons
  - [x] `settingsView.js`: callout icons (check, info, file, alert, send)
  - [x] `login-log.js`: email template inline SVGs
- [x] CSS: `.security-test`, `.security-test-status`, `.smtp-status.info`
- [x] USER_GUIDE.html: sections 3.7, 4.1, 4.2, 5.5, 6.1 updated
- [x] Documentation: CORE_FEATURES, TRACK_CHANGELOG, TRACK_STATUS updated
