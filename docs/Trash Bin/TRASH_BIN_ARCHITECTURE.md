# KIẾN TRÚC & DATABASE - TRASH BIN

## 1. Thay đổi Database Schema

Để cơ chế Soft Delete kết hợp Auto-Purge 45 ngày hoạt động ổn định, cấu trúc bảng `renewals` cần thay đổi như sau:

### 1.1 Thêm Column `deleted_at`

Cần thêm 1 trường thời gian để ghi lại thời điểm một item bị xóa.

```sql
ALTER TABLE renewals 
ADD COLUMN deleted_at TIMESTAMPTZ DEFAULT NULL;
```

### 1.2 Tạo Index để hỗ trợ truy vấn Thùng rác và Auto-Purge

Việc query Thùng rác (`deleted_at IS NOT NULL`) và cron lọc mốc 45 ngày cần được tối ưu bằng Index.

```sql
CREATE INDEX idx_renewals_deleted 
ON renewals(deleted_at) 
WHERE deleted_at IS NOT NULL;
```

## 2. Tương tác với Sub-Tables (Cascade)

Khi một item nằm ở Thùng rác (đang ở trạng thái `is_active = false` & `deleted_at != NULL`), dữ liệu lịch sử ở các bảng liên kết như:

- `renewal_history`
- `notification_log`
- `audit_log`

vẫn **LƯU TRỮ VÀ GIỮ NGUYÊN**.

Khi cron hoạt động thực hiện thao tác xóa Hard Delete, dữ liệu ở sub-tables sẽ được tự động xóa theo cascade vì cơ chế Foreign Key:
`REFERENCES renewals(id) ON DELETE CASCADE`.

## 3. Cập nhật Audit Log (Nhật ký thay đổi)

Hiện tại bảng `audit_log` đang ghi nhận action `create`, `update`, `renew`, `delete`.
Hệ thống cần bổ sung 2 types mới:

- `'restore'`: Được ghi khi user thực hiện khôi phục từ thùng rác.
- `'purge'`: Được ghi khi item bị xóa vĩnh viễn (User tự xóa hoặc Vercel Cron tự động xóa). Mặc dù bản thân item `renewals` sẽ bị xóa và trigger ON DELETE CASCADE, nhưng nếu muốn lưu audit log dài hạn hơn cho mục đích tracking, ta có thể lưu bảng audit không cascade (trong tương lai) hoặc chỉ tracking log cơ bản qua file (hiện tại Cascade xóa mất log). Hiện tại, với logic ON DELETE CASCADE ở `audit_log`, action `'purge'` có thể ko lưu được lâu vì `audit_log` củng sẽ biến mất. Tạm thời chỉ bổ sung `'restore'`.

## 4. API Layer (Supabase Service Key)

Các API functions thuộc `/api/renewals.js` sẽ cập nhật:

- **PUT /api/renewals**: Thêm `deleted_at` vào danh sách `ALLOWED_UPDATE_FIELDS` để phục vụ thao tác Restore (Update lại `deleted_at = NULL`).
- **DELETE /api/renewals**: Cập nhật logic:

  ```js
  const { error } = await supabase
      .from('renewals')
      .update({ is_active: false, deleted_at: new Date().toISOString() })
      .eq('id', id);
  ```

- Thêm cơ chế Hard delete để Empty Trash (truyền tham số `?permanent=true`).
