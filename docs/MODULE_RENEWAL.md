# MODULE_RENEWAL — Module gia hạn

## Renewal Flow

1. User nhấn **"Gia hạn"** trên renewal card
2. Modal yêu cầu nhập:
   - Ngày thực hiện gia hạn
   - Chi phí lần này (VND)
   - Số tháng gia hạn (12, 24, 36...)
   - Ghi chú
3. Hệ thống:
   - Lưu `renewal_history` (old_expiry, new_expiry, cost, period)
   - Cập nhật `renewals.expiry_date` = hạn mới
   - Cập nhật `renewals.cost` = chi phí mới
   - Reset `notification_log` cho item này

## Renewal History

Mỗi item có tab lịch sử hiển thị:

| Ngày gia hạn | Hạn cũ → Hạn mới | Thời hạn | Chi phí | Ghi chú |
|---|---|---|---|---|
| 01/03/2026 | 15/03/2026 → 15/03/2027 | 12 tháng | 500,000đ | Gia hạn 1 năm |
| 01/03/2025 | 15/03/2025 → 15/03/2026 | 12 tháng | 450,000đ | |

## Cost Analytics

| Thống kê | Mô tả |
|---|---|
| Tổng chi phí tháng | renewals hết hạn trong tháng |
| Tổng chi phí năm | Cộng dồn theo năm |
| Theo khách hàng | Bảng tổng hợp, top chi phí |
| Theo loại dịch vụ | domain vs hosting vs SSL |
| Trend | Biểu đồ từ `renewal_history` |

## Service Types

| Type | Mô tả |
|---|---|
| `domain` | Tên miền |
| `hosting` | Web hosting, VPS, Server |
| `ssl` | Chứng chỉ SSL/TLS |
| `email` | Email hosting |
| `other` | Khác (mở rộng) |

## Tìm kiếm & Lọc

- **Search**: Tìm theo tên, khách hàng, nhà cung cấp
- **Filter by type**: Domain, Hosting, SSL, Other
- **Filter by status**: Quá hạn, Sắp hết, An toàn
- **Filter by customer**: Dropdown danh sách
- **Sort**: Ngày hết hạn, tên, chi phí
