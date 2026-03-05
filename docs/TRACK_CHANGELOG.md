# TRACK_CHANGELOG — Lịch sử thay đổi

## [1.2.0] — 2026-03-05 — Security Settings & SMTP Configuration

### Added

- 🔐 **Bảo mật nâng cao (Settings)** — Section riêng trong Cài đặt cho 2FA & SMTP
  - 2FA toggle (default tắt) — bật/tắt xác minh 2 bước (OTP)
  - SMTP toggle (default tắt) — bật/tắt email cảnh báo thiết bị mới
  - Nút **"Gửi OTP thử"** — test 2FA bằng `supabase.auth.signInWithOtp()`
  - Nút **"Gửi thử"** — test SMTP qua `POST /api/auth/smtp-test`
- 📧 **SMTP Credentials Form** — Nhập Email Gmail + App Password ngay trong Settings UI
  - Lưu vào DB (`settings` key `smtp_credentials`)
  - Ưu tiên: DB > .env (env vars làm fallback)
- 🆕 **`api/auth/smtp-test.js`** — API endpoint gửi test email qua Nodemailer
  - Đọc credentials từ DB, fallback env vars
  - Error handling chi tiết (invalid login, auth failure, SMTP chưa cấu hình)
  - Email template với inline SVG icons (Lucide paths)

### Changed

- 🎨 **Emoji → SVG Icons** — Thay tất cả icon ký tự bằng Lucide SVG
  - `settingsView.js`: ✅→check, 💡→info, 📖→file, ⚠→alert, test buttons → send
  - `login-log.js` email template: ⚠️📧💻🌐🕐 → inline SVG paths
  - Email subject: xóa emoji prefix
- 📧 **SMTP credentials source** — `login-log.js` đọc SMTP từ DB trước, `.env` làm fallback
- 📖 **USER_GUIDE.html** — Cập nhật 4 sections:
  - 3.7: Thêm "Bảo mật nâng cao" (bảng tính năng + form SMTP)
  - 4.1: 2FA mặc định tắt, bật tại Settings
  - 4.2: SMTP bật/tắt + credentials từ UI
  - 5.5: Chia thành Cách 1 (Settings UI) + Cách 2 (env vars)
  - 6.1: Gộp migration files thành 1 file `schema.sql`

### New Files

- `api/auth/smtp-test.js` — SMTP test endpoint

### CSS

- `.security-test` — test button area (flex row, border-top separator)
- `.security-test-status` — success/error/info color variants
- `.smtp-status.info` — info variant cho SMTP status
- `.smtp-actions` → `justify-content: flex-start` (buttons align left)

---

## [1.1.1] — 2026-03-05 — User Guide & Help FAB

### Added

- 📖 **USER_GUIDE.html** — Viết lại toàn bộ tài liệu hướng dẫn sử dụng (9 phần, 1360+ dòng)
  - Tổng quan dự án, Quick Start, Tính năng chi tiết, Authentication, Tích hợp bên thứ 3, Deploy, Database Schema, Kiến trúc, PWA & Notifications
  - Scrollspy navigation — sidebar menu tự động highlight theo vị trí cuộn
  - Responsive layout (sidebar + main), dark/light mode, code blocks, callout boxes
- ❓ **Floating Help FAB** — Nút tròn ❓ ở góc phải dưới mở USER_GUIDE.html trong tab mới
  - `app.js`: tạo `<a class="help-fab">` với HelpCircle SVG icon
  - `styles.css`: responsive positioning (mobile: trên bottom-nav, desktop: góc phải dưới)
  - Ẩn trên trang Login

### Changed

- 🧭 **Navigation** — Xóa item "Hướng dẫn" khỏi `NAV_ITEMS` trong `navView.js` (chuyển sang FAB)

### Fixed

- 🐛 **White Screen (Vite Cache)** — Xóa `node_modules/.vite` cache cũ gây lỗi `archiveRenewal export not found`

---

## [1.1.0] — 2026-03-05 — PWA Enhancements, Login Audit & Bug Fixes

### Added

- 📲 **PWA Install Banner** — Custom install prompt cho Android/PC (capture `beforeinstallprompt`, hiện banner với nút Install/Dismiss, persist dismiss state via localStorage)
  - `src/lib/installPrompt.js` — module mới xử lý install prompt lifecycle
  - CSS: banner styling, responsive, animation
- 🔢 **Badge API** — App icon badge hiển thị số dịch vụ cần chú ý (≤30 ngày)
  - `navigator.setAppBadge()` / `clearAppBadge()` trên supported platforms
  - Tích hợp vào `fetchAlertCount` flow và `renewals-changed` event
  - Service Worker: `setAppBadge()` khi nhận push notification
- 🔐 **Login Audit System** — Ghi log đăng nhập, phát hiện thiết bị mới, gửi email cảnh báo
  - `login_logs` table (email, status, ip_address, user_agent, device_info, is_new_device)
  - `api/auth/login-log.js` — API POST (log + detect new device) + GET (history)
  - `authState.js` — `logLoginAttempt()` + `parseDeviceInfo()` gọi API sau mỗi login
  - Gmail SMTP email alert (`nodemailer`) khi phát hiện thiết bị mới
  - Account page "Lịch sử đăng nhập" — timeline UI, status badges, device info, IP, relative time
- 📦 **Archive Confirm Dialog** — `showArchiveConfirm()` xác nhận trước khi lưu trữ
  - Tích hợp vào Dashboard + Detail Page
- 📦 **Archive Button trên Detail Page** — Thêm nút "Lưu trữ" cạnh Gia hạn/Sửa/Xoá
- 📦 **Archive Empty State** — Custom message + icon 📦 khi bộ lọc "Lưu trữ" trống
- 📝 **Audit Log Labels** — Thêm labels cho `archive` / `unarchive` actions trong nhật ký thay đổi

### Fixed

- 🐛 **XSS vulnerability (BUG-01)** — Thay `innerHTML` bằng safe `textContent` + DOM creation trong auto-suggest dropdown (`renewalFormView.js`)
- 🐛 **API validation (IMP-02)** — Whitelist `by` parameter trong `/api/analytics` (chỉ nhận: customer, type, provider, year)

### New Files

- `src/lib/installPrompt.js` — PWA install prompt handler
- `api/auth/login-log.js` — Login audit API

### Dependencies

- `nodemailer` — Gmail SMTP for login alert emails

### Env Vars (mới)

- `SMTP_USER` — Gmail address for sending alerts
- `SMTP_PASS` — Gmail App Password (16 chars)

---

## [1.0.0] — 2026-03-03 — Phase 8: User Authentication & Account Management

### Added

- 🔐 **User Authentication** — Login 2-step (email/password + OTP 8 chữ số qua email)
  - `src/lib/authState.js` — quản lý auth state (signIn, verifyOtp, signOut, suppress events, late-subscriber fix)
  - `src/lib/authGuard.js` — route protection (public: `/login`, protected: tất cả còn lại)
  - `api/lib/auth.js` — JWT middleware cho API routes
  - `src/pages/loginPage.js` + `src/views/loginView.js` — login page UI (2-step form, OTP input)
- 👤 **Account Page** — trang quản lý tài khoản riêng biệt (tách từ Settings)
  - `src/pages/accountPage.js` + `src/views/accountView.js` — profile info, đổi mật khẩu 2-step, đổi email, đăng xuất
  - Route `/account`, nav item "Tài khoản" (icon User, sau Cài đặt)
  - Breadcrumb: `'account' → 'Tài khoản'`
- 🔑 **Đổi mật khẩu 2-step** — verify current password trước → mới cho nhập password mới
  - `verifyPassword()` — check via `signInWithPassword` với suppress events
  - Auto reset form sau 3 giây khi thành công
- 📧 **Đổi email** — nhập email mới → gửi link xác minh qua Supabase
- 👁 **Password visibility toggle** — nút eye icon trên tất cả input password (login + account)
- 🔔 **Auth state late-subscriber fix** — `onAuthChange()` ngay lập tức fire callback với current state khi đăng ký

### Changed

- 🌞 **Light mode mặc định** — `theme.js` default `'light'` thay vì `'dark'` cho tất cả pages kể cả login
- 📁 **Collapsible Settings** — tất cả sections trong Settings có chevron toggle (expand/collapse)
  - Mặc định mở: Giao diện
  - Mặc định đóng: Thông báo, Dữ liệu, Thông tin ứng dụng
- 🧭 **Navigation** — thêm "Tài khoản" (5 items: Dashboard, Analytics, Thùng rác, Cài đặt, Tài khoản)
- 🔒 **API routes** — tất cả endpoints yêu cầu JWT auth (renewals, analytics, settings)
- ⚡ **Settings cleanup** — xóa account section ra thành trang riêng, xóa unused handlers

### New Files

- `src/lib/authState.js` — auth state management
- `src/lib/authGuard.js` — route protection
- `api/lib/auth.js` — JWT middleware
- `src/pages/loginPage.js` — login page logic
- `src/views/loginView.js` — login page UI
- `src/pages/accountPage.js` — account page logic
- `src/views/accountView.js` — account page UI

---

## [0.9.0] — 2026-03-03 — Phase 7: Polish & Deploy

### Added

- 📱 **Responsive 375px** — ultra-small screen rules: stat cards 1-column, filter chips compact, pagination vertical, topbar/icons smaller
- 📱 **Responsive 768px** — tablet grid refinements: analytics stats 2-column, detail-stats 2-column
- 📜 **Table horizontal scroll** — `.table-scroll-wrapper` cho history/analytics tables trên mobile (min-width 500px)
- 🌑 **Dark mode Shoelace fixes** — `sl-input`, `sl-select`, `sl-textarea`, `sl-dialog` dark theme override
- 🌑 **`color-scheme: dark`** — native form elements tự động dark mode
- 📦 **Offline caching** — Service Worker v2: pre-cache app shell, network-first navigation, cache-first static assets
- 🍎 **Apple PWA meta** — `apple-mobile-web-app-capable`, `status-bar-style`, `apple-touch-icon` 512px
- 🔗 **Font preload** — Google Fonts Inter preload + `font-display=swap`
- 🏷️ **Manifest enhanced** — `id`, `scope`, `lang`, `dir`, `categories` fields
- 🔒 **Security meta** — `X-Content-Type-Options`, `referrer-policy`
- 💬 **Noscript fallback** — thông báo yêu cầu JavaScript
- 🎨 **Dual theme-color** — `prefers-color-scheme` media query cho theme-color meta

### Fixed

- 🐛 **`--color-card-bg` undefined** — 3 CSS references (`.detail-back-btn`, `.detail-stat-card`, `.service-card`) → `var(--color-surface)`
- 🐛 **Hardcoded box-shadow** — analytics stat cards + sections dùng `rgba(0,0,0,...)` → `var(--color-shadow)` tokens

### Verified

- ✅ Production build: `npm run build` — 1930 modules, 0 errors
- ✅ Output: `dist/` — index.html (2.39 kB), CSS (147 kB), JS (709 kB)

---

## [0.8.0] — 2026-03-03 — Phase 6: Notification System

### Added

- 🔔 **Web Push Notifications** — subscribe/unsubscribe via VAPID, save trực tiếp qua Supabase client
  - `src/push.js` — quản lý push subscription (subscribe, unsubscribe, check status)
  - `public/sw.js` — Service Worker xử lý push events, notification click → navigate
  - `public/manifest.json` — PWA manifest với app info và icons
- 📱 **Telegram Bot Integration** — gửi thông báo gia hạn qua Telegram Bot API
  - `api/lib/telegram.js` — utility gửi message (retry 1 lần + xử lý rate limit 429)
  - Settings UI: bật/tắt toggle, Bot Token + Chat ID inputs, nút "Gửi thử"
- ⏰ **Cron Job mở rộng** — `api/cron/check-renewals.js` gửi Push + Telegram cho renewals ≤30 ngày
  - Dedup logic: `notification_log` table + unique constraint
  - Auto-cleanup logs > 90 ngày
  - Filter `deleted_at IS NULL` (không gửi cho dịch vụ đã xóa)
- 🖼️ **PWA Icons** — `icon-192.png`, `icon-512.png` + favicon
- 🔴 **Dashboard Badge** — red badge trên nav "Dashboard" hiển thị count renewals ≤30 ngày, micro-animation pulse
- 🔒 **RLS Policy** — `push_subscriptions`: anon insert/delete, service_role full access
- ⚙️ **Settings Notification UI** — push status indicator, toggle button, Telegram form
- 🧪 **Testing Scripts** — `test-push.js` (push test), `test-cron.js` (cron simulation + dry-run)
- 📄 **Deployment Guide** — `docs/DEPLOY_VERCEL.md` hướng dẫn 7 bước deploy Vercel + Supabase Integration

### Changed

- 🔧 **`web-push`** chuyển từ devDependencies → dependencies (cần cho Vercel serverless)
- 🎨 **Sidebar logo** — dùng PWA icon thay vì ô vuông "RR" text
- 📌 **VAPID env var** — cron job fallback `VITE_VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY`

### Fixed

- 🐛 **Push subscription save** — refactor từ `fetch('/api/push/subscribe')` → Supabase client trực tiếp (Vite dev server không hỗ trợ Vercel functions)
- 🐛 **Telegram test** — refactor từ `fetch('/api/telegram/test')` → gọi Telegram API trực tiếp từ browser
- 🐛 **VAPID env var mismatch** — cron job dùng sai tên biến `VAPID_PUBLIC_KEY`
- 🐛 **Cron gửi cho dịch vụ đã xóa** — thêm `.is('deleted_at', null)` filter

### Verified

- ✅ Web Push: subscribe thành công, nhận notification test
- ✅ Telegram: gửi thử thành công, cron simulation 12 dịch vụ
- ✅ Dashboard badge hiển thị đúng (12 items)
- ✅ Settings UI hoạt động (push toggle + Telegram config)

---

## [0.7.0] — 2026-03-03 — Trash Bin (Thùng Rác)

### Added

- 🗑️ **Trash Bin page** (`/trash`) — trang thùng rác với danh sách items đã xóa, countdown 45 ngày, restore/delete actions
  - `src/pages/trashPage.js` — page logic (fetch, restore, permanent delete, empty trash)
  - `src/views/trashView.js` — UI component (cards, empty state, info banner, loading state)
  - +250 dòng CSS cho trash page (cards, countdown, empty state, responsive)
- ♻️ **Restore** — khôi phục item từ thùng rác về Dashboard (`is_active = true, deleted_at = null`)
- 💀 **Permanent Delete** — xóa vĩnh viễn từ thùng rác (hard DELETE)
- 🧹 **Empty Trash** — dọn sạch tất cả items trong thùng rác (bulk hard DELETE)
- ⏰ **Auto-Purge Cron** — `api/cron/check-renewals.js`, tự động xóa items >45 ngày
- 🔔 **3 Confirm Dialogs mới** — soft delete (warning), permanent delete (danger), empty trash (danger + count)
- 📊 **5 Fetcher functions** — `fetchTrashedRenewals`, `restoreRenewal`, `hardDeleteRenewal`, `emptyTrash` + updated `deleteRenewal`
- 🗄️ **Database**: `deleted_at TIMESTAMPTZ` column + partial index `idx_renewals_deleted`
- 🧭 **Navigation**: "Thùng rác" item trong sidebar/bottom nav (4 items)
- 📍 **Breadcrumb**: `'trash' → 'Thùng rác'` segment label

### Changed

- 🗑️ **Delete flow** — "Xóa" → "Chuyển vào thùng rác" (warning variant thay vì danger)
- 💬 **Toast message** — "Đã chuyển vào thùng rác" thay vì "Đã xóa thành công"
- 📝 **Audit log** — thêm action `'restore'` cho khôi phục từ thùng rác

### Verified

- ✅ Navigation 4 items hiển thị đúng (Desktop sidebar + Mobile bottom nav)
- ✅ Trash page UI: empty state, info banner "45 ngày", breadcrumb
- ✅ Confirm dialog soft delete: "Chuyển vào thùng rác" wording
- ⚠️ Cần chạy migration `deleted_at` column trên Supabase

---

## [0.6.0] — 2026-03-03 — Phase 5.3: Analytics YTD, Filter Fixes & Seed v2

### Added

- 📊 **So sánh cùng kỳ (Quarterly YTD)** — bảng mới trong Analytics so sánh chi phí gia hạn cùng kỳ quý qua các năm
  - Title dynamic: "So sánh cùng kỳ (Quý I)" tự đổi theo quý hiện tại
  - Fetcher: `fetchYTDComparison()` lọc records theo `quarterEndMonth`
  - Cột "So với [năm nay]": tính `(năm đó - năm nay) / năm nay × 100%`
  - Label **"Năm nay (tạm tính)"** cho dòng năm hiện tại
- 🏷️ **Tạm tính label** — bảng "Lịch sử chi phí theo năm": năm hiện tại hiện YoY% kèm "(tạm tính)", highlight nền tím + icon ⬤
- ✂️ **Truncate ghi chú** — cột Notes trong history table `max-width: 200px`, text dài hiện `...`, hover mở rộng
- 🌱 **Seed Script v2** — heavy hitters (5 items, period 3-6 tháng), dữ liệu 2026 Q1, ghi chú dài, audit log entries (3-6 edits)

### Fixed

- 🐛 **Dashboard stat cards** — fix: dùng `filteredRenewals` thay vì `renewals` gốc → stat cards cập nhật khi chọn bộ lọc thời gian/loại/trạng thái
- 🐛 **Time filter range** — fix: thêm `upperBound` → filter `[cutoff, upperBound]` thay vì chỉ lower bound
- 🐛 **YTD comparison direction** — fix: tính `(row - thisYear) / thisYear` thay vì ngược lại → ↑ = chi nhiều hơn năm nay

### Changed

- 📦 **Seed heavy hitters** — thêm 2 items period=3 tháng (Redis Cache, SSL Comodo) để đảm bảo renewal_history có records trong 2026

### Verified

- ✅ Stat cards cập nhật đúng khi chọn "Năm nay", "1 tháng qua"
- ✅ Bảng "So sánh cùng kỳ (Quý I)" hiện đúng dữ liệu 2026 Q1
- ✅ Cột ghi chú truncate/hover hoạt động
- ✅ Seed tạo 15 năm lịch sử chi phí (2012-2026)

---

## [0.5.2] — 2026-03-03 — Routing Migration & Breadcrumb

### Changed

- 🔀 **Router**: chuyển từ hash-based (`#/`) sang History API (`pushState`/`popstate`) — clean URLs
- 🧭 **Breadcrumb**: thêm component dynamic breadcrumb trong topbar (thay thế `<h1>` title tĩnh)
- 🏠 **Topbar**: tích hợp `breadcrumbView.js`, xoá `ROUTE_TITLES` map
- ← **Back button**: chuẩn hoá nút quay lại trên Detail Page (dùng `detail-back-btn` giống Analytics)
- 📂 **Navigate calls**: cập nhật tất cả 9 files dùng `navigate()` với clean paths

### Added

- 🆕 `src/views/breadcrumbView.js` — parse URL pathname → breadcrumb trail, hỗ trợ dynamic label qua `breadcrumb:title` event
- 🎨 CSS breadcrumb: `.breadcrumb`, `.breadcrumb-item`, `.breadcrumb-separator`, `.breadcrumb-current`

### Verified

- ✅ Clean URLs: `/`, `/analytics`, `/settings`, `/renewal/:id` — không có `#`
- ✅ Browser Back/Forward hoạt động bình thường
- ✅ Direct URL access (gõ URL trực tiếp) hoạt động
- ✅ 404 fallback → redirect `/`
- ✅ Breadcrumb hiển thị đúng trên mọi trang, click parent navigate đúng
- ✅ Detail page: breadcrumb hiển thị tên dịch vụ thay vì UUID

---

## [0.5.1] — 2026-03-03 — Phase 5.2: Analytics Enhancements & UI Polish

### Added

- 📊 **Bảng "Theo nhà cung cấp"** — 12 providers, server icons (SVG), phân trang 10 items/page
- 💫 **Animated counter** — stat cards countUp effect (duration 800ms)
- 💰 **Card "Sắp tới"** — chi phí 30 ngày tới (count items + tổng VND)
- 🔗 **Drilldown pages** — click khách hàng/nhà cung cấp → `#/analytics/customer/:name`, `#/analytics/provider/:name`
- 📅 **Time Filter** — dropdown "Tất cả / Năm nay / 12 tháng / 6 tháng / 3 tháng / 1 tháng / Tùy chỉnh" trên Analytics & Dashboard
- 📄 **Phân trang Analytics** — bảng khách hàng/nhà cung cấp 10 items/page (thay "Xem thêm / Thu gọn")
- 👆 **Dashboard stat card click-through** — click card → chuyển đến filter tương ứng

### Changed

- 📐 **Charts layout** — tách "Xu hướng 12 tháng" thành row riêng full-width (340px height), Doughnut + Bar trên 1 hàng 2 cột
- 🔧 **Cost-bar fix** — progress bar tính theo `cost / totalCost` (% tổng) thay vì `cost / maxCost` (top 1 = 100%)
- 🎨 **Doughnut legend** — fix icon chú thích méo → hình tròn hoàn hảo (`pointStyle: 'circle'`)
- 📊 **Bar chart** — thu nhỏ `maxBarThickness: 45`, `barPercentage: 0.5` cho cân đối
- 🧹 **SVG icons** — thay toàn bộ emoji ký tự (🥇👤🏢) bằng SVG Lucide icons
- 🔧 **Combobox z-index** — fix dropdown overlap (`focus-within: z-index: 1001`)
- 🎨 **Suggest dropdown background** — đổi sang `var(--color-surface)` cho dark/light mode

### Verified

- ✅ Phân trang bảng KH (9 items → không phân trang) và NCC (12 items → 2 trang)
- ✅ Cost-bar tỷ lệ % chính xác
- ✅ Biểu đồ xu hướng 12 tháng hiển thị cân đối full-width
- ✅ Legend chú thích Doughnut hình tròn đẹp

---

## [0.5.0] — 2026-03-03 — Phase 5.1: Analytics Page

### Added

- 📊 Analytics Page (`#/analytics`) — trang thống kê chi phí gia hạn hoàn chỉnh
- 📈 **Chart.js** integration (tree-shaken) — Doughnut chart (loại dịch vụ) + Bar chart (chi phí theo năm)
- 💰 3 Stat Cards — Chi phí / tháng, Chi phí / năm, Tổng đang quản lý (icon + format VND)
- 👤 Bảng "Theo khách hàng" — 9 rows, sort giảm dần, inline progress bars
- 📅 Bảng "Theo năm" — lịch sử YoY với badges tăng/giảm (↑ đỏ / ↓ xanh)
- 🧹 Nút "Xóa bộ lọc" — hiện khi filter/sort lệch mặc định, reset 1 click
- 🔧 Sort dropdown fix — khi sort ≠ "Gấp nhất" thì hiển thị danh sách phẳng (không gom nhóm)

### Changed

- 🏗️ `analyticsPage.js` — parallel fetch 4 nguồn dữ liệu + tính toán cost thông minh
- 🎨 `styles.css` — +200 dòng CSS analytics (stat cards, tables, charts row, cost bars, YoY badges)
- 📦 Dependencies — thêm `chart.js` vào package.json

---

## [0.4.0] — 2026-03-02 — Phase 4: Status Filter, Pagination & UI

### Added

- 🔍 Status Filter — bộ lọc Tình trạng (Quá hạn, Sắp hết hạn, An toàn) với color dots trực quan
- 📄 Pagination — phân trang 10 items/page với logic gom nhóm (group by urgency) thống nhất, đảm bảo header không bị lặp lại qua các trang
- 🎨 Filter UI Refresh — gom nhóm thanh tìm kiếm và bộ lọc vào container `.filters-section` hiện đại
- 📦 Icons for Labels — dùng Lucide icons (`package`, `clock`) thay thế văn bản thuần tủy cho nhãn "Dịch vụ" và "Tình trạng"
- 💫 Square-rounded Chips — thiết kế nút bấm filter với viền bo góc 8px (chuẩn SaaS hiện đại) và trạng thái active `primary-soft` nổi bật

### Changed

- 🔄 Dashboard State — thêm `statusFilter`, `currentPage`, `pageSize` vào file `dashboardPage.js`
- 🎯 Grouping Rendering — chỉnh sửa `renewalListView.js` để render header inline tuỳ ngữ cảnh thay vì lặp lại mỗi trang
- 💾 Filter Persistence — `statusFilter` hiện được lưu chung trong `sessionStorage`
- 🎨 CSS Refactoring — loại bỏ styles cũ, chuẩn hóa `.filter-chips`, `.filter-row`, `.filter-label` (sử dụng Flexbox)

### Verified

- ✅ Hoạt động phân trang với dữ liệu lớn (>15 items mẫu)
- ✅ Header các nhóm không bị lặp trên trang 2, 3
- ✅ Layout bộ lọc responsive tốt, đẹp và hiện đại

---

## [0.3.1] — 2026-03-02 — Phase 3: UX Upgrades

### Changed

- 🗑️ Delete confirmation — thay `confirm()` bằng Shoelace Dialog (icon thùng rác đỏ, nút Hủy/Xóa)
- ✅ Form validation — hiển thị Vietnamese error messages dưới mỗi field trống, auto-clear khi nhập
- 📱 Responsive mobile (≤480px) — cards wrap, actions xuống dòng, search stacks, meta font nhỏ hơn
- 💾 Filter/Sort persistence — lưu `typeFilter` + `sortBy` vào `sessionStorage`
- 💰 Tổng đã chi — field mới trong Detail View = cost hiện tại + SUM(history costs)
- 🎯 Card spacing — tăng padding/gap, fix icon alignment (dark mode toggle, search icon)

### Added

- 🌱 `scripts/seed.js` — Seed script tạo data mẫu ngẫu nhiên
  - `npm run seed` / `npm run seed:clear`
  - Hỗ trợ tuỳ chỉnh số lượng, flag `--clear` xoá data cũ
  - Tự tạo renewal history cho ~40% items
  - Dev dependency: `dotenv`

### Verified

- ✅ Delete dialog Shoelace hiển thị đúng (cả Dashboard + Detail Page)
- ✅ Form validation error messages tiếng Việt
- ✅ Sort/Filter persist qua sessionStorage
- ✅ No console errors

---

## [0.3.0] — 2026-03-02 — Phase 3: Core UI

### Added

- 📊 Dashboard — stat cards (tổng, quá hạn, sắp hết hạn, chi phí tháng), urgency grouping
- 🃏 Renewal Card — type icon, status badge, countdown, cost, purchase age, action buttons
- 📝 Renewal Form — add/edit modal (Shoelace Dialog, validation, auto-calc period)
- 🔁 Renew Modal — gia hạn action, auto-calculate new expiry from current
- 📋 Renewal Detail Page — full info grid (7 fields), status badge, action buttons, history table
- 🔍 Search & Filter — text search (debounced), type chip filter, sort dropdown (4 options)
- 📜 History View — table showing renewal history with dates, costs, notes
- 🧭 Navigation — bottom nav (mobile) + sidebar nav (desktop) with active state
- 🎨 CSS Design System — 740+ lines: dual theme (dark/light), responsive breakpoints, transitions
- ♿ Accessibility — `prefers-reduced-motion`, `focus-visible` keyboard navigation
- 💀 Loading States — skeleton cards, spinners, empty states with contextual messages
- 🖱️ Card click → navigate to detail page

### New Files

- `src/views/renewalDetailView.js` — full detail view with info grid + history
- `src/views/renewalCardView.js` — individual card component
- `src/views/renewalListView.js` — grouped list with urgency sections
- `src/views/renewalFormView.js` — add/edit form modal
- `src/views/renewFormView.js` — renew action modal
- `src/views/historyView.js` — standalone history table view

### Verified

- ✅ Dashboard loads with stat cards and renewal list
- ✅ Add/Edit/Delete renewal flows working
- ✅ Gia hạn (renew) flow with auto-calculated new expiry
- ✅ Search, filter, and sort functional
- ✅ Detail page shows full renewal info + history
- ✅ Light/Dark theme toggle working
- ✅ No console errors

---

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
