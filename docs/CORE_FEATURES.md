# CORE_FEATURES — Đặc tả tính năng chi tiết

## F01 — Dashboard

**Mô tả**: Trang chính hiển thị tổng quan tất cả renewals.

### Stat Cards (top)

| Card | Giá trị | Màu |
|---|---|---|
| Tổng quản lý | `COUNT(renewals)` | Neutral |
| Quá hạn | `COUNT(overdue)` | 🔴 Red |
| Sắp hết hạn (≤30 ngày) | `COUNT(expiring)` | 🟡 Yellow |
| Chi phí tháng này | `SUM(cost) WHERE expiry IN month` | 🔵 Blue |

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
- **Xóa**: Confirm dialog → `UPDATE renewals SET is_active = FALSE` (soft delete)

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
| Trạng thái | Toggle group | Quá hạn, Sắp hết, An toàn, Tất cả |
| Khách hàng | Dropdown | Dynamic từ data |

### Sort

| Option | SQL |
|---|---|
| Gấp nhất (mặc định) | `expiry_date ASC` |
| Mới nhất | `created_at DESC` |
| Tên A-Z | `name ASC` |
| Chi phí cao nhất | `cost DESC` |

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

---

## F06 — Cost Analytics

**Mô tả**: Thống kê chi phí tổng hợp.

### Cards

| Metric | Công thức |
|---|---|
| Chi phí tháng này | `SUM(cost)` renewals expiring this month |
| Chi phí năm nay | `SUM(cost)` renewals expiring this year |
| Tổng tất cả | `SUM(cost)` all active renewals |

### Bảng phân tích

- **Theo khách hàng**: customer → count items, total cost
- **Theo loại dịch vụ**: type → count items, total cost
- **Theo nhà cung cấp**: provider → count items, total cost

### Trend (từ renewal_history)

- Bar chart: chi phí theo năm
- So sánh YoY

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
