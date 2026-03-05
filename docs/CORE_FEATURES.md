# CORE_FEATURES — Đặc tả tính năng chi tiết

## F01 — Dashboard

**Mô tả**: Trang chính hiển thị tổng quan tất cả renewals.

### Stat Cards (top)

| Card | Giá trị | Màu | Click action |
|---|---|---|---|
| Tổng quản lý | `COUNT(renewals)` | Neutral | Reset filters (filter:all) |
| Quá hạn | `COUNT(overdue)` | 🔴 Red | Lọc quá hạn |
| Sắp hết hạn (≤30 ngày) | `COUNT(expiring)` | 🟡 Yellow | Lọc sắp hết hạn |
| Chi phí tháng | `SUM(cost / renewal_period)` các gói còn hạn | 🔵 Blue | Navigate Analytics |

> **Lưu ý**: Stat cards sử dụng `filteredRenewals` (đã lọc) thay vì danh sách gốc — cập nhật real-time theo bộ lọc thời gian/loại/trạng thái/tìm kiếm.

### Danh sách Renewals

- Nhóm theo urgency: Quá hạn → 1 ngày → 3 ngày → ... → An toàn
- Sort mặc định: `expiry_date ASC` (gấp nhất lên trên)
- Mỗi item = `renewal-card` component
- Empty state khi chưa có data → CTA "Thêm mới"

---

## F02 — CRUD Renewal

**Mô tả**: Thêm / Sửa / Xóa mục gia hạn.

### Form Fields

| Field | Type | Required | Default | Validation |
|---|---|---|---|---|
| Tên | text | ✅ | - | max 200 chars |
| Loại | select | ✅ | `domain` | enum service_types |
| Khách hàng | text | ❌ | - | max 100 chars |
| Nhà cung cấp | text | ❌ | - | max 100 chars |
| Ngày hết hạn | date | ✅ | - | không cho chọn quá khứ (khi thêm mới) |
| Chi phí (VND) | number | ❌ | 0 | ≥ 0, integer |
| Thời hạn (tháng) | number | ❌ | 12 | 1-120 |
| Ghi chú | textarea | ❌ | - | max 500 chars |

### Actions

- **Thêm mới**: Modal overlay → validate → `INSERT renewals`
- **Sửa**: Pre-fill form → validate → `UPDATE renewals`
- **Xóa (Chuyển vào thùng rác)**: Shoelace Dialog xác nhận (icon thùng rác, nút Hủy/"Chuyển vào thùng rác", variant warning) → `UPDATE renewals SET is_active = FALSE, deleted_at = NOW()` → Dịch vụ vào thùng rác 45 ngày trước khi bị auto-purge

### Validation Messages

- Hiển thị `helpText` tiếng Việt dưới mỗi field trống khi submit
- Tự động xóa lỗi khi user bắt đầu nhập (`sl-input`, `sl-change` event)
- Focus vào field lỗi đầu tiên

---

## F03 — Tìm kiếm & Lọc

**Mô tả**: Tìm và lọc renewals trên dashboard.

### Search

- Input text → tìm trong `name`, `customer`, `provider`
- Debounce 300ms
- Case-insensitive

### Filters

| Filter | Type | Options |
|---|---|---|
| Loại dịch vụ | Multi-select chips | domain, hosting, ssl, email, storage, other |
| Tình trạng | Status chips | Tất cả, Quá hạn, Sắp hết hạn, An toàn |
| Thời gian | Dropdown | Tất cả / 1 tháng / 3 tháng / 6 tháng / 12 tháng / Năm nay / Tùy chỉnh |

### Time Filter Logic

- Bộ lọc thời gian sử dụng **range-based** `[cutoff, upperBound]` theo `expiry_date`
- Tất cả filters áp dụng cho cả Dashboard stat cards và danh sách
- "Năm nay": `cutoff = Jan 1, <năm hiện tại>`, `upperBound = Dec 31, <năm hiện tại>`
- Tùy chỉnh: 2 input date picker (từ — đến)

### Pagination (Phân trang)

- Hiển thị 10 items mỗi trang (`pageSize = 10`).
- Nút "Trước" / "Sau" và hiển thị "Trang X / Y" kèm tổng số mục "Hiển thị A-B / Z mục".
- **Logic gom nhóm (Grouping)**: Toàn bộ danh sách được gom nhóm theo mức độ khẩn cấp (Quá hạn -> An toàn) *trước* khi phân trang. Group headers (ví dụ: "QUÁ HẠN 2") chỉ inlines render khi có sự thay đổi nhóm, đảm bảo không bị lặp lại vô nghĩa giữa các trang.
- Reset về trang 1 mỗi khi thay đổi Search, Filter type, hoặc Filter status.

### Sort

| Option | SQL |
|---|---|
| Gấp nhất (mặc định) | `expiry_date ASC` |
| Mới nhất | `created_at DESC` |
| Cập nhật mới nhất | `updated_at DESC` |
| Tên A-Z | `name ASC` |
| Chi phí cao nhất | `cost DESC` |

### Persistence

- Sort và Filter type lưu vào `sessionStorage('rr_dashboard_state')`
- Tự động khôi phục khi quay lại trang Dashboard
- Search query không persist (reset khi reload)

---

## F04 — Gia hạn (Renew Action)

**Mô tả**: Thực hiện gia hạn 1 item, lưu lịch sử.

### Trigger

- Button "Gia hạn" trên mỗi renewal card
- Hoặc trong detail view

### Renew Modal Fields

| Field | Type | Required | Default |
|---|---|---|---|
| Ngày gia hạn | date | ✅ | Hôm nay |
| Chi phí lần này | number | ✅ | `renewals.cost` hiện tại |
| Số tháng | number | ✅ | `renewals.renewal_period` |
| Ghi chú | textarea | ❌ | - |

### Logic sau khi submit

1. `INSERT renewal_history` (old_expiry, new_expiry, cost, period)
2. `UPDATE renewals SET expiry_date = new_expiry, cost = new_cost`
3. `DELETE notification_log WHERE renewal_id = $1` (reset notifications)
4. Refresh dashboard

---

## F05 — Lịch sử gia hạn

**Mô tả**: Xem lịch sử gia hạn của từng item.

### UI

- Section trong Detail View
- Bảng timeline: ngày gia hạn, hạn cũ → mới, chi phí, ghi chú
- Sort: `created_at DESC` (mới nhất trước)
- **Phân trang**: 10 items/trang với nút Trước/Tiếp
- **Truncate ghi chú**: Cột ghi chú `max-width: 200px`, text dài hiện `...`, hover mở rộng (`white-space: normal`)

### Data

```sql
SELECT * FROM renewal_history
WHERE renewal_id = $1
ORDER BY created_at DESC;
```

### Tổng đã chi (Detail View)

- Hiển thị `Tổng đã chi = cost hiện tại + SUM(history costs)`
- Highlight màu primary khi có lịch sử gia hạn

---

## F06 — Cost Analytics ✅

**Mô tả**: Trang thống kê chi phí gia hạn (route `/analytics`). Sử dụng **Chart.js** (tree-shaken).

### Stat Cards (4 thẻ, animated counter)

| Metric | Công thức | Màu |
|---|---|---|
| Chi phí / tháng | `SUM(cost / renewal_period)` cho items chưa quá hạn | 🟢 Green |
| Chi phí / năm | Card trên × 12 | 🟠 Orange |
| Tổng đang quản lý | `SUM(cost)` tất cả active renewals (filtered) | 🟣 Purple |
| Sắp tới (30 ngày · N) | `SUM(cost)` items hết hạn trong 30 ngày tới + count | 🟡 Yellow |

### Charts (Chart.js) — 2 hàng

**Hàng 1** (2 cột):

- **Doughnut chart**: Phân bổ chi phí theo loại dịch vụ. Legend hình tròn (`pointStyle: 'circle'`), tooltip hiển thị VND + % + số mục.
- **Bar chart**: Chi phí gia hạn theo năm (từ `renewal_history`). `maxBarThickness: 45`, tooltip VND format.

**Hàng 2** (full-width):

- **Line chart**: Xu hướng 12 tháng gần nhất, chiều cao `340px`, fill area dưới đường.

### Time Filter

- Dropdown chọn khoảng thời gian: Tất cả / Năm nay / 12 tháng / 6 tháng / 3 tháng / 1 tháng / Tùy chỉnh
- Áp dụng range-based `[cutoff, upperBound]` cho stat cards và bảng KH/NCC
- Bar chart + bảng theo năm + xu hướng 12 tháng **không bị ảnh hưởng** (dữ liệu lịch sử toàn bộ)

### Data Tables (2 cột, phân trang)

- **Theo khách hàng**: customer → count items, total cost, inline progress bar. Click → drilldown `/analytics/customer/:name`.
- **Theo nhà cung cấp**: provider → count items, total cost, progress bar. Click → drilldown `/analytics/provider/:name`. Icon SVG server.
- **Phân trang**: 10 items/trang, nút Trước/Tiếp + "Trang X / Y".

### Bảng "Lịch sử chi phí theo năm" (YoY)

- year → lần gia hạn, total cost, YoY badge (↑ tăng đỏ / ↓ giảm xanh)
- Năm hiện tại: highlight nền tím, icon ⬤, YoY kèm label **(tạm tính)**
- Phân trang 10 items/trang

### Bảng "So sánh cùng kỳ" (Quarterly YTD Comparison) ✅ NEW

- So sánh chi phí gia hạn **cùng kỳ quý** (Q1=T1-T3, Q2=T1-T6, Q3=T1-T9, Q4=cả năm) qua các năm
- Title dynamic: **"So sánh cùng kỳ (Quý I)"** tự thay đổi theo quý hiện tại
- Fetcher: `fetchYTDComparison()` → chỉ lấy records có `renewed_date` trong tháng ≤ `quarterEndMonth`
- Cột "So với [năm nay]": `(năm đó - năm nay) / năm nay × 100%`
- Năm hiện tại hiện badge **"Năm nay (tạm tính)"**
- Các năm khác: ↑ = chi nhiều hơn năm nay, ↓ = chi ít hơn

### Drilldown Detail Pages

- `/analytics/customer/:name` — danh sách dịch vụ của khách hàng
- `/analytics/provider/:name` — danh sách dịch vụ của nhà cung cấp

### Planned Enhancements

- Export báo cáo PNG/PDF

---

## F07 — Push Notification

**Mô tả**: Web Push notification tự động.

### User flow

1. Mở app lần đầu → hỏi quyền notification
2. User cho phép → subscribe push → save to DB
3. Cron 8h sáng → check renewals → gửi push

### Notification format

- **Title**: `🔥 Còn 1 ngày — example.com`
- **Body**: `Domain example.com (KH: Công ty ABC) hết hạn 03/03/2026`
- **Icon**: App icon 192px
- **Click action**: Mở app, scroll đến item

---

## F08 — Telegram Notification

**Mô tả**: Gửi cảnh báo song song qua Telegram Bot.

### Setup (1 lần)

1. Tạo bot @BotFather → lấy token
2. Lấy chat_id
3. Nhập trong Settings

### Hành vi

- Cron gửi cùng lúc Push + Telegram
- Message Markdown với emoji theo level
- Gom tất cả alerts vào 1 message/ngày

---

## F09 — Settings

**Mô tả**: Cấu hình app.

### Sections

| Section | Settings |
|---|---|
| **Giao diện** | Chuyển đổi Dark / Light Mode |
| **Bảo mật nâng cao** | 2FA toggle (OTP), SMTP toggle (email cảnh báo), SMTP credentials form, test buttons |
| **Web Push** | Bật/tắt, re-subscribe |
| **Telegram** | Bot token, Chat ID, Bật/tắt, Test send |
| **Danh mục** | Thêm/sửa/xóa service types |
| **Data** | Export JSON, Import JSON |

### Bảo mật nâng cao

| Feature | Mô tả | Default | DB Key | Test |
|---|---|---|---|---|
| Xác minh 2 bước (OTP) | OTP qua email mỗi lần login | Tắt | `two_factor_enabled` | Nút "Gửi OTP thử" |
| Email cảnh báo thiết bị mới | Gửi email khi IP/UA mới | Tắt | `smtp_enabled` | Nút "Gửi thử" |

### SMTP Credentials Form

- Hiện khi bật SMTP toggle
- Fields: Email Gmail + App Password (16 ký tự)
- **Lưu cài đặt** → save vào DB (`settings` key `smtp_credentials`)
- **Gửi thử** → call `POST /api/auth/smtp-test` gửi test email
- **Ưu tiên**: Database > .env (env vars làm fallback)

### API — `api/auth/smtp-test.js`

| Method | Auth? | Mô tả |
|---|---|---|
| `POST` | JWT | Gửi test email qua SMTP. Đọc credentials từ DB, fallback env. |

## F10 — Export / Import

**Mô tả**: Backup và restore dữ liệu.

### Export

- Xuất JSON: `{ renewals, renewal_history, settings }`
- Filename: `renewal-backup-YYYY-MM-DD.json`
- Download trực tiếp

### Import

- Upload file JSON
- Validate schema trước khi import
- Options: **Merge** (thêm mới) hoặc **Replace** (ghi đè)
- Confirm dialog trước khi thực hiện

---

## F11 — Audit Log (Nhật ký thay đổi) ✅

**Mô tả**: Ghi lại mọi thay đổi trên dịch vụ.

### Actions tracked

| Action | Trigger | Changes stored |
|---|---|---|
| `create` | Thêm dịch vụ mới | `null` |
| `renew` | Gia hạn | `{ expiry_date: { old, new }, cost: { old, new } }` |
| `update` | Sửa bất kỳ field nào | `{ [field]: { old, new } }` |
| `delete` | Chuyển vào thùng rác | `null` |
| `restore` | Khôi phục từ thùng rác | `null` |
| `archive` | Lưu trữ dịch vụ | `null` |
| `unarchive` | Bỏ lưu trữ | `null` |

### UI (in Detail View)

- Section "Nhật ký thay đổi" dạng timeline
- Phân trang 10 entries/trang
- Mỗi entry hiển thị: icon + label action, timestamp, diff changes

### Database

```sql
SELECT * FROM audit_log
WHERE renewal_id = $1
ORDER BY created_at DESC;
```

---

## F12 — Seed Script

**Mô tả**: Script tạo dữ liệu mẫu cho testing.

### Chạy

```bash
npm run seed           # Thêm 20 items
npm run seed 30        # Thêm 30 items
npm run seed:clear     # Xóa tất cả + thêm 20 items
```

### Tính năng

- **Heavy hitters**: 5 items cố định với period ngắn (3-6 tháng) từ 2012-2021 → >10 lịch sử gia hạn mỗi item
- **Dữ liệu 2026**: Đảm bảo `renewal_history` có records trong Q1 2026 (cho bảng So sánh cùng kỳ)
- **Phân bổ trạng thái**: Overdue, sắp hết hạn (1 ngày, 3 ngày, 1 tuần, 2 tuần, 1 tháng), an toàn
- **Cost variation**: ±15% mỗi lần gia hạn (mô phỏng biến động giá)
- **Audit log**: Tự sinh entries cho create, renew, update (3-6 edits cho heavy hitters)
- **Ghi chú dài**: Một số items có ghi chú >100 ký tự để test tính năng truncate

---

## F13 — Thùng rác (Trash Bin) ✅

**Mô tả**: Cơ chế Soft Delete với grace period 45 ngày. Items xóa từ Dashboard sẽ vào thùng rác thay vì bị xóa vĩnh viễn.

### Luồng xử lý

| Luồng | Mô tả | SQL |
|---|---|---|
| **Soft Delete** | User xóa từ Dashboard | `UPDATE SET is_active = false, deleted_at = NOW()` |
| **Restore** | User khôi phục từ thùng rác | `UPDATE SET is_active = true, deleted_at = NULL` |
| **Permanent Delete** | User xóa vĩnh viễn từ thùng rác | `DELETE FROM renewals WHERE id = $1` |
| **Empty Trash** | User dọn sạch thùng rác | `DELETE FROM renewals WHERE is_active = false AND deleted_at IS NOT NULL` |
| **Auto-Purge** | Vercel Cron hàng ngày | `DELETE FROM renewals WHERE deleted_at <= NOW() - 45 days` |

### UI

- **Nav**: "Thùng rác" với icon Trash2 trong sidebar/bottom nav
- **Route**: `/trash` → `trashPage.js` + `trashView.js`
- **Card**: Icon loại dịch vụ + tên + "Đã xóa X ngày trước" + "Còn Y ngày bị xóa vĩnh viễn"
- **Actions**: Nút "Khôi phục" (success) + "Xóa vĩnh viễn" (danger)
- **Header**: Title + nút "Dọn sạch" (khi có items)
- **Info banner**: "Các mục sẽ tự động xóa vĩnh viễn sau 45 ngày"
- **Empty state**: Icon thùng rác + "Thùng rác trống"

### Confirm Dialogs

| Dialog | Message | Button | Variant |
|---|---|---|---|
| Soft Delete | "Dịch vụ sẽ được chuyển vào thùng rác" | "Chuyển vào thùng rác" | `warning` |
| Permanent Delete | "Hành động xóa vĩnh viễn không thể khôi phục" | "Xóa vĩnh viễn" | `danger` |
| Empty Trash | "Bạn sắp xóa vĩnh viễn [N] mục" | "Dọn sạch" | `danger` |

### Cron Auto-Purge

- Endpoint: `/api/cron/check-renewals` (piggyback trên cron đã có)
- Grade period: 45 ngày từ `deleted_at`
- Schedule: Hàng ngày (01:00 UTC / 08:00 VN)

---

## F14 — User Authentication ✅

**Mô tả**: Xác thực người dùng qua email/password + 2FA (OTP qua email).

### Login Flow (2-step)

1. **Step 1 — Credentials**: Nhập email + password → `signInWithPassword` → suppress auth events
2. **Step 2 — OTP Verify**: Gửi OTP 8 chữ số qua email → nhập OTP → `verifyOtp(type: 'email')` → authenticated

### Auth State (`src/lib/authState.js`)

| Function | Mô tả |
|---|---|
| `initAuth()` | Khởi tạo Supabase listener + getSession |
| `onAuthChange(cb)` | Đăng ký listener, **fire ngay** với state hiện tại (fix late-subscriber miss) |
| `signInWithCredentials(email, pw)` | Step 1: verify password + gửi OTP |
| `verifyOtp(email, token)` | Step 2: xác minh mã OTP |
| `signOut()` | Đăng xuất |
| `verifyPassword(pw)` | Kiểm tra mật khẩu hiện tại (dùng signInWithPassword + suppress events) |
| `changePassword(old, new)` | Verify old → update password |
| `changeEmail(newEmail)` | Gửi link xác minh tới email mới |
| `isAuthenticated()` | Check session |
| `getUser()` | Lấy user object |

### Auth Guard (`src/lib/authGuard.js`)

- Routes công khai: `/login`
- Routes bảo vệ: tất cả còn lại → redirect `/login` nếu chưa đăng nhập
- User đã đăng nhập vào `/login` → redirect `/`

### API Auth Middleware (`api/lib/auth.js`)

- Xác thực JWT từ header `Authorization: Bearer <token>`
- Dùng `supabase.auth.getUser(token)` để verify
- Trả 401 nếu thiếu/sai token

### Password Visibility Toggle

- Nút eye icon (👁) trên tất cả input password
- Toggle giữa `type="password"` và `type="text"`

### Suppress Events

- Flag `_suppressEvents` ngăn `onAuthStateChange` gây redirect sai trong multi-step flow (signIn → signOut → sendOTP)

---

## F15 — Account Management ✅

**Mô tả**: Trang quản lý tài khoản riêng biệt (tách từ Settings).

### Route & Navigation

- **Route**: `/account` → `accountPage.js` + `accountView.js`
- **Nav**: "Tài khoản" (icon User) — vị trí cuối cùng trong nav bar (sau Cài đặt)
- **Breadcrumb**: `'account' → 'Tài khoản'`

### Sections

| Section | Mô tả |
|---|---|
| **Thông tin tài khoản** | Hiển thị email đang đăng nhập |
| **Đổi mật khẩu** | 2-step: verify current → enter new + confirm |
| **Đổi email** | Nhập email mới → gửi link xác minh |
| **Lịch sử đăng nhập** | Timeline 20 lần login gần nhất, device info, IP, badges |
| **Đăng xuất** | Button đăng xuất → redirect `/login` |

### Change Password — 2 Step Flow

1. **Step 1**: Nhập mật khẩu hiện tại → click "Xác minh" → `verifyPassword()` qua Supabase
2. **Step 2** (ẩn cho đến khi verify xong): Nhập mật khẩu mới + xác nhận → click "Đổi mật khẩu"
3. Thành công → toast + auto reset về step 1 sau 3 giây

### UI Updates từ Settings

| Thay đổi | Mô tả |
|---|---|
| **Light mode mặc định** | `getTheme()` default `'light'` thay vì `'dark'` |
| **Collapsible sections** | Settings sections có chevron toggle, click to expand/collapse |
| **Section mặc định** | Theme = mở, Notifications = đóng, Data = đóng, About = đóng |

---

## F16 — Login Audit & Alert ✅

**Mô tả**: Ghi log mọi lần đăng nhập, phát hiện thiết bị mới, gửi email cảnh báo.

### Database — `login_logs`

| Column | Type | Mô tả |
|---|---|---|
| `id` | UUID PK | Auto-generated |
| `email` | TEXT | Email đăng nhập |
| `status` | TEXT | `'success'` hoặc `'failed'` |
| `ip_address` | TEXT | IP từ request headers |
| `user_agent` | TEXT | Raw user agent string |
| `device_info` | TEXT | Parsed: "Chrome / Windows" |
| `is_new_device` | BOOLEAN | True nếu IP + UA chưa từng thấy |
| `created_at` | TIMESTAMPTZ | Thời gian đăng nhập |

### API — `api/auth/login-log.js`

| Method | Auth? | Mô tả |
|---|---|---|
| `POST` | Không | Ghi log (gọi từ frontend sau login) |
| `GET` | JWT | Lấy login history cho user hiện tại |

### New Device Detection

- So sánh `(email + ip_address + user_agent)` với các records `status = 'success'` trước đó
- Nếu không match → `is_new_device = true`
- Gửi email cảnh báo qua **Gmail SMTP** (`nodemailer`)

### Email Alert

- Kiểm tra `smtp_enabled` setting trước khi gửi
- Đọc SMTP credentials từ DB (key `smtp_credentials`), fallback `SMTP_USER` / `SMTP_PASS` env vars
- Template HTML với inline SVG icons (Lucide paths) thay vì emoji — tương thích mọi email client
- Bảng chi tiết (email, thiết bị, IP, thời gian) + hướng dẫn đổi mật khẩu

### Login History UI (Account Page)

- Section "Lịch sử đăng nhập" — `loadLoginHistory(accessToken)`
- Timeline items: status dot (✓/✕), badge (Thành công/Thất bại), "⚠ Thiết bị mới"
- Device info + IP + relative time (vừa xong, 5 phút trước, 2 ngày trước...)
- Max 20 items, hover tooltip full timestamp

---

## F17 — Archive Management ✅

**Mô tả**: Lưu trữ dịch vụ không cần gia hạn. Khác với Trash (xóa, 45 ngày grace period).

### Actions

| Action | Trigger | Mô tả |
|---|---|---|
| **Archive** | Nút 📦 trên card (Dashboard) + Detail Page | `UPDATE SET archived_at = NOW()` |
| **Unarchive** | Trong bộ lọc "Lưu trữ" | `UPDATE SET archived_at = NULL` |

### UI

- **Confirm dialog**: `showArchiveConfirm()` trước khi archive
- **Filter**: Chip "Lưu trữ" trong bộ lọc trạng thái
- **Empty state**: Custom message + icon 📦 khi không có items lưu trữ
- **Detail Page**: Nút "Lưu trữ" trong header actions

### Audit Log

- Actions tracked: `archive`, `unarchive`
- Labels + colors + icons trong `ACTION_LABELS`

---

## F18 — User Guide & Help FAB ✅

**Mô tả**: Tài liệu hướng dẫn sử dụng tích hợp trực tiếp trong app với nút truy cập nhanh.

### USER_GUIDE.html

- File HTML tĩnh tại `docs/USER_GUIDE.html` (9 phần, 1360+ dòng)
- Nội dung: Tổng quan, Quick Start, Tính năng, Authentication, Tích hợp bên thứ 3, Deploy, DB Schema, Kiến trúc, PWA
- Scrollspy navigation — sidebar menu auto-highlight theo vị trí cuộn
- Responsive 2-column layout (sidebar + main), dual theme, code blocks, callout boxes

### Floating Help FAB

- Nút tròn ❓ (HelpCircle SVG) tại góc phải dưới
- Click → mở `USER_GUIDE.html` trong tab mới (`target="_blank"`)
- Mobile: `bottom: 80px` (trên bottom-nav) | Desktop: `bottom: 28px`
- Ẩn trên trang Login (`updateShellVisibility`)
- CSS: `.help-fab` — `position: fixed`, `z-index: 49`, hover scale + shadow animation
