# WORKFLOW & DATA FLOW - TRASH BIN

## 1. Vòng đời của một Renewal Record

Sự hiện diện của tính năng Thùng rác tác động lên vòng đời thông thường của record.

Dưới đây là một vòng đời điển hình:

1. **Khởi tạo**: Item được thêm vào (`is_active: true`, `deleted_at: null`).
2. **Theo dõi**: Thông báo nhắc nhở gửi đi thông qua Vercel Cron.
3. **Xóa mềm (Soft Delete)**: Người dùng quyết định xóa (không còn theo dõi).
   - SQL: `UPDATE renewals SET is_active = false, deleted_at = NOW() WHERE id = $1`
   - Item biến mất khỏi Dashboard. Notification Cron sẽ bỏ qua item này (do requires `is_active: true`).
4. **Đợi tại Thùng rác**: Grace Period 45 ngày (đếm ngược từ `deleted_at`).
5. **Phân nhánh cuối**:
   - **Nhánh A (Restore)**: User chọn Khôi phục -> SQL: `UPDATE is_active = true, deleted_at = null`. Item sống lại trang Dashboard và nhận thông báo lại bình thường.
   - **Nhánh B (User Purge)**: User vào thùng rác chọn "Xóa vĩnh viễn" hoặc "Dọn sạch" -> SQL: `DELETE FROM renewals WHERE id = $1` (hard delete).
   - **Nhánh C (Cron Auto-Purge)**: Job chạy lúc 2h sáng (02:00) hàng ngày kiểm tra -> Xóa tất cả với điều kiện `<= NOW - 45 days`.

## 2. Cron Auto-Purge Data Flow

Vercel Cron được sử dụng để duy trì độ "sạch" của database.

### Kịch bản (Hobby Plan Limitation)

Trên Vercel Hobby tier, chỉ hỗ trợ **1 Cron Job** duy nhất. Ta đang có job: `/api/cron/check-renewals` (Chạy gửi Push/Telegram Notification - 08:00 AM daily).

**Giải pháp đề xuất tích hợp (Piggybacking):**
Để không phải nâng cấp gói Vercel, ta sẽ nhúng luồng Auto-Purge Trashed Items vào phía đuôi (sau khi process notification xong) của file `/api/cron/check-renewals.js`.

**Data Flow:**

1. Vercel Cron fires `GET /api/cron/check-renewals`.
2. Thực thi xử lý Gửi thông báo hết hạn cho các items active (logic hiện có).
3. Đuôi script thực thi hàm `purgeExpiredTrash()`.
4. Hàm query: `SELECT id FROM renewals WHERE deleted_at <= NOW() - interval '45 days'`.
5. Thực thi `DELETE FROM renewals WHERE id IN (...)`.
6. Phản hồi Response OK cho cả Scheduled Notifications + Trash Purged count.
