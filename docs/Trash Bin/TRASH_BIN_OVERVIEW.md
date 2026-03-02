# TỔNG QUAN TÍNH NĂNG THÙNG RÁC (TRASH BIN)

## 1. Giới thiệu chức năng

Tính năng **Thùng Rác (Trash Bin)** được phát triển nhằm mục đích cung cấp cơ chế **Soft Delete (Xóa Mềm)** an toàn cho ứng dụng Renewal Reminder.
Thay vì xóa vĩnh viễn ngay lập tức một dịch vụ gia hạn khỏi hệ thống (như hiện tại), khi người dùng click "Xóa", dịch vụ sẽ được chuyển vào một màn hình trung gian gọi là Thùng rác.

Các bản ghi nằm trong thùng rác sẽ trải qua quá trình chờ (grace period) là **45 ngày** trước khi bị **Auto-Purge (Xóa Vĩnh Viễn)** bởi hệ thống.

## 2. Ý nghĩa & Giá trị mang lại

- **Ngăn ngừa sai sót do người dùng (Human Error Prevention):** Xóa nhầm là một rủi ro thường gặp. Việc cho phép "Hoàn tác" (Khôi phục) giúp tăng sự tập trung và giảm lo âu cho quá trình sử dụng.
- **Bảo toàn tính nguyên vẹn của dữ liệu:** Không xóa hẳn dữ liệu quá khứ nếu vô tình kích hoạt.
- **Tối ưu hóa Database (Auto-Purge):** Tránh hiện trạng rác dữ liệu tồn đọng quá lâu dài hạn vì cơ chế Xóa Vĩnh Viễn sau 45 ngày tự động bằng CronJob.
- **Auditing rõ ràng:** Tracking dễ dàng chu kỳ vòng đời thông qua bảng `audit_log`, từ lúc `create` -> `update` -> `delete` (soft) -> `restore` hoặc `purge` (hard delete).

## 3. Đặc điểm kỹ thuật cốt lõi

- **Mô hình**: Soft Delete kết hợp Timestamps.
- **Trạng thái**: Tách biệt giữa `is_active` (trạng thái hoạt động, ẩn/hiện) và `deleted_at` (timestamp lúc bị xóa, nhằm phục vụ đếm thời gian 45 ngày).
- **Cleanup Job**: Tận dụng hạ tầng `Vercel Cron` (đã có ở `/api/cron/check-renewals` hoặc cron mới) chạy ngầm hàng ngày định kỳ.

## 4. Các luồng xử lý chính

1. **Delete**: User xóa cấu hình từ Dashboard -> API gán `is_active = false`, `deleted_at = NOW()`.
2. **List Trash**: User xem /trash -> Hệ thống query `is_active = false` VÀ `deleted_at IS NOT NULL`.
3. **Restore**: User khôi phục -> API gán ngược lại `is_active = true`, `deleted_at = NULL`.
4. **Permanent Delete**: User chủ động xóa vĩnh viễn từng item hoặc cọn trống -> DB Hard Delete.
5. **Auto-Purge**: Vercel Cron kiểm tra ngày hàng ngày -> DB Hard Delete (`deleted_at <= NOW - 45 days`).

---
**Phiên bản tài liệu**: 1.0 (Lưu trữ và theo dõi thay đổi Trash Bin)
