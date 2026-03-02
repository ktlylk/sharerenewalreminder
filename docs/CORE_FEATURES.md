# CORE_FEATURES — Đặc tả tính năng chi tiết

## F01 — Dashboard

**Mô tả**: Trang chính hiển thị tổng quan tất cả renewals.

### Stat Cards (top)

| Card | Giá trị | Màu |
|---|---|---|
| Tổng quản lý | `COUNT(renewals)` | Neutral |
| Quá hạn | `COUNT(overdue)` | 🔴 Red |
| Sắp hết hạn (≤30 ngày) | `COUNT(expiring)` | 🟡 Yellow |
| Chi phí tháng | `SUM(cost / renewal_period)` các gói còn hạn | 🔵 Blue |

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
- **Xóa**: Shoelace Dialog xác nhận (icon thùng rác, nút Hủy/Xóa) → `UPDATE renewals SET is_active = FALSE` (soft delete)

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
| Loại dịch vụ | Multi-select chips | domain, hosting, ssl, email, other |
| Tình trạng | Status chips | Tất cả, Quá hạn, Sắp hết hạn, An toàn |
| Khách hàng | Dropdown | Dynamic từ data (Dự kiến) |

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

- Tab hoặc expandable section trong detail view
- Bảng timeline: ngày gia hạn, hạn cũ → mới, chi phí, ghi chú
- Sort: `created_at DESC` (mới nhất trước)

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

**Mô tả**: Trang thống kê chi phí gia hạn (route `#/analytics`). Sử dụng **Chart.js** (tree-shaken).

### Stat Cards (4 thẻ, animated counter)

| Metric | Công thức | Màu |
|---|---|---|
| Chi phí / tháng | `SUM(cost / renewal_period)` cho items chưa quá hạn | 🟢 Green |
| Chi phí / năm | Card trên × 12 | 🟠 Orange |
| Tổng đang quản lý | `SUM(cost)` tất cả active renewals | 🟣 Purple |
| Sắp tới (30 ngày) | `SUM(cost)` items hết hạn trong 30 ngày tới | 🟡 Yellow |

### Charts (Chart.js) — 2 hàng

**Hàng 1** (2 cột):

- **Doughnut chart**: Phân bổ chi phí theo loại dịch vụ. Legend hình tròn (`pointStyle: 'circle'`), tooltip hiển thị VND + % + số mục.
- **Bar chart**: Chi phí gia hạn theo năm (từ `renewal_history`). `maxBarThickness: 45`, tooltip VND format.

**Hàng 2** (full-width):

- **Line chart**: Xu hướng 12 tháng gần nhất, chiều cao `340px`, fill area dưới đường.

### Time Filter

- Dropdown chọn khoảng thời gian: Tất cả / Năm nay / 12 tháng / 6 tháng / 3 tháng / 1 tháng / Tùy chỉnh
- Áp dụng cho cả Analytics và Dashboard

### Data Tables (2 cột, phân trang)

- **Theo khách hàng**: customer → count items, total cost, inline progress bar (tỷ lệ % trên tổng chi phí). Click → drilldown `#/analytics/customer/:name`.
- **Theo nhà cung cấp**: provider → count items, total cost, progress bar (tỷ lệ % trên tổng chi phí). Click → drilldown `#/analytics/provider/:name`. Icon SVG server.
- **Phân trang**: 10 items/trang, nút Trước/Tiếp + "Trang X / Y".

### Bảng "Theo năm" (YoY)

- year → lần gia hạn, total cost, YoY badge (↑ tăng đỏ / ↓ giảm xanh)

### Drilldown Detail Pages

- `#/analytics/customer/:name` — danh sách dịch vụ của khách hàng
- `#/analytics/provider/:name` — danh sách dịch vụ của nhà cung cấp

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
| **Web Push** | Bật/tắt, re-subscribe |
| **Telegram** | Bot token, Chat ID, Bật/tắt, Test send |
| **Danh mục** | Thêm/sửa/xóa service types |
| **Data** | Export JSON, Import JSON |

---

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
