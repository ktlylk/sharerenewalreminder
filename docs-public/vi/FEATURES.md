# Tính năng — Renewal Reminder

## Tổng quan

18 tính năng quản lý gia hạn hosting, domain, SSL với hệ thống thông báo tự động đa kênh.

## Tính năng cốt lõi

### 1. Dashboard

Trang chính hiển thị tổng quan renewals theo mức độ khẩn cấp.

- **Thẻ thống kê**: Tổng số mục, quá hạn, sắp hết hạn (≤30 ngày), chi phí tháng
- **Nhóm theo mức độ**: Quá hạn → 1 ngày → 3 ngày → 1 tuần → 2 tuần → 1 tháng → An toàn
- **Phân trang**: 10 mục mỗi trang với header nhóm

### 2. CRUD Dịch vụ

Thêm, sửa, xóa các mục hosting/domain/SSL.

- **Trường dữ liệu**: Tên, loại (domain/hosting/ssl/email/other), khách hàng, nhà cung cấp, ngày hết hạn, chi phí (VND), thời hạn gia hạn, ghi chú
- **Kiểm tra dữ liệu**: Trường bắt buộc với thông báo lỗi tiếng Việt
- **Xóa**: Xóa mềm → chuyển vào Thùng rác (45 ngày trước khi xóa vĩnh viễn)

### 3. Tìm kiếm & Lọc

- **Tìm kiếm**: Theo tên, khách hàng, nhà cung cấp (debounce 300ms)
- **Lọc loại**: Multi-select chips cho từng loại dịch vụ
- **Lọc trạng thái**: Tất cả, Quá hạn, Sắp hết hạn, An toàn
- **Lọc thời gian**: Tất cả / 1 tháng / 3 tháng / 6 tháng / 1 năm / Năm nay / Tùy chỉnh
- **Sắp xếp**: Theo mức độ khẩn cấp, mới nhất, cập nhật gần nhất, tên A-Z, chi phí cao nhất
- **Lưu trạng thái**: Bộ lọc được lưu vào sessionStorage

### 4. Gia hạn

Thực hiện gia hạn dịch vụ với lưu lịch sử đầy đủ.

- **Modal**: Nhập ngày gia hạn, chi phí, thời hạn (tháng), ghi chú
- **Tự động tính**: Ngày hết hạn mới = hạn hiện tại + thời hạn
- **Lịch sử**: Lưu hạn cũ/mới, chi phí, thời hạn vào `renewal_history`
- **Reset**: Xóa log thông báo cho mục đó (kích hoạt lại cảnh báo)

### 5. Lịch sử gia hạn

Timeline tất cả các lần gia hạn trước đó của mỗi dịch vụ.

- Bảng với: ngày gia hạn, hạn cũ → mới, thời hạn, chi phí, ghi chú
- Phân trang (10 mục/trang)
- Tính tổng chi phí đã chi

### 6. Thùng rác

Xóa mềm với thời gian chờ 45 ngày trước khi xóa vĩnh viễn.

- **Khôi phục**: Trả mục về dashboard
- **Xóa vĩnh viễn**: Xóa hoàn toàn
- **Dọn sạch**: Xóa vĩnh viễn tất cả
- **Tự động dọn**: Cron job xóa các mục quá 45 ngày

### 7. Lưu trữ

Lưu trữ dịch vụ không cần theo dõi gia hạn nữa (khác với Thùng rác).

- Hành động Lưu trữ/Bỏ lưu trữ với dialog xác nhận
- Chip lọc để xem mục đã lưu trữ
- Được theo dõi trong nhật ký thay đổi

## Hệ thống thông báo

### 8. Web Push Notification (VAPID)

Thông báo push trình duyệt tự động dựa trên ngày hết hạn.

| Mức độ | Điều kiện | Gửi lặp? |
|--------|-----------|----------|
| `1month` | ≤ 30 ngày | 1 lần |
| `2weeks` | ≤ 14 ngày | 1 lần |
| `1week` | ≤ 7 ngày | 1 lần |
| `3days` | ≤ 3 ngày | 1 lần |
| `1day` | ≤ 1 ngày | 1 lần |
| `overdue` | < 0 ngày | Mỗi ngày |

- Chống trùng lặp qua bảng `notification_log`
- Nhấn thông báo → mở app và chuyển đến dịch vụ tương ứng

### 9. Telegram Bot

Kênh thông báo song song qua Telegram Bot API.

- Gom tất cả dịch vụ sắp hết hạn trong 1 tin nhắn/ngày
- Định dạng Markdown với chỉ báo mức độ khẩn cấp
- Cấu hình Bot Token & Chat ID trong Cài đặt
- Bật/tắt độc lập

### 10. Trung tâm thông báo

Chuông thông báo với dropdown ở thanh trên cùng.

- Badge hiển thị số chưa đọc
- Bỏ qua từng thông báo hoặc xóa tất cả
- Deep link đến chi tiết dịch vụ cụ thể

## Thống kê

### 11. Thống kê chi phí

Dashboard phân tích chi phí đầy đủ với biểu đồ tương tác.

- **Thẻ thống kê**: Chi phí tháng, chi phí năm, tổng đang quản lý, sắp tới 30 ngày
- **Biểu đồ Doughnut**: Phân bổ chi phí theo loại dịch vụ
- **Biểu đồ Bar**: Chi phí gia hạn theo năm (từ lịch sử)
- **Biểu đồ Line**: Xu hướng chi phí 12 tháng
- **Bảng**: Chi phí theo khách hàng, theo nhà cung cấp (có drilldown)
- **So sánh YoY**: So sánh cùng kỳ theo quý
- **Bộ lọc thời gian**: Lọc thống kê theo khoảng thời gian

## Xác thực & Bảo mật

### 12. Xác thực người dùng (2FA)

Đăng nhập 2 bước: email/mật khẩu + OTP xác minh.

- Bước 1: Nhập thông tin đăng nhập → xác minh mật khẩu
- Bước 2: Mã OTP 8 chữ số gửi qua email → nhập OTP
- Xác thực API dựa trên JWT
- Bảo vệ route (auth guard)

### 13. Quản lý tài khoản

Trang tài khoản riêng biệt (tách từ Cài đặt):

- Đổi mật khẩu (2 bước: xác minh hiện tại → nhập mới)
- Đổi email (gửi link xác minh)
- Timeline lịch sử đăng nhập
- Đăng xuất

### 14. Nhật ký đăng nhập & Cảnh báo email

- Ghi log mọi lần đăng nhập (thành công/thất bại)
- Phát hiện thiết bị mới (so sánh IP + User Agent)
- Gửi cảnh báo qua Gmail SMTP khi đăng nhập từ thiết bị mới
- Lịch sử đăng nhập trong trang Tài khoản (20 lần gần nhất)

### 15. Cài đặt bảo mật

- Bật/tắt 2FA (OTP qua email) — mặc định TẮT
- Bật/tắt SMTP (cảnh báo thiết bị mới) — mặc định TẮT
- Cấu hình SMTP credentials qua giao diện Cài đặt (fallback env vars)

## PWA & Cài đặt

### 16. Cài đặt PWA

Gợi ý cài đặt tùy chỉnh cho Android/PC.

- Bắt sự kiện `beforeinstallprompt`
- Banner tùy chỉnh với nút Cài đặt/Bỏ qua
- Badge API: icon app hiển thị số dịch vụ cần chú ý

### 17. Cài đặt ứng dụng

- **Giao diện**: Chuyển đổi Dark / Light mode
- **Web Push**: Bật/tắt, đăng ký lại
- **Telegram**: Bot token, Chat ID, bật/tắt, gửi thử
- **Danh mục**: Thêm/sửa/xóa loại dịch vụ
- **Dữ liệu**: Xuất JSON backup, Nhập JSON khôi phục (gộp hoặc ghi đè)

### 18. Nhật ký thay đổi

Theo dõi mọi thay đổi trên dịch vụ.

| Hành động | Mô tả |
|-----------|-------|
| `create` | Thêm dịch vụ mới |
| `renew` | Thực hiện gia hạn |
| `update` | Sửa thông tin (có diff) |
| `delete` | Chuyển vào thùng rác |
| `restore` | Khôi phục từ thùng rác |
| `archive` | Lưu trữ |
| `unarchive` | Bỏ lưu trữ |

- Hiển thị dạng timeline trong trang chi tiết dịch vụ
- Lưu trữ diff dạng JSONB cho các thay đổi trường
