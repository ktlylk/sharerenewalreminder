# OPS_TESTING — Chiến lược Testing

## Test Levels

| Level | Tool | Scope |
|---|---|---|
| Unit | Vitest | `reminder.js` logic, date calculations |
| Integration | Vitest + MSW | API routes + Supabase mock |
| E2E | Browser manual | Full user flows |
| PWA | Lighthouse | Installability, offline |

## Manual Test Cases

### CRUD

- [ ] Thêm renewal → hiển thị trên dashboard
- [ ] Sửa renewal → data cập nhật
- [ ] Xóa renewal → biến mất (soft delete)
- [ ] Search → tìm đúng kết quả
- [ ] Filter by type → lọc chính xác

### Gia hạn

- [ ] Bấm "Gia hạn" → nhập chi phí + thời hạn mới
- [ ] expiry_date cập nhật đúng
- [ ] Lịch sử gia hạn hiển thị record mới
- [ ] Analytics tổng chi phí đúng

### Notification

- [ ] Subscribe Web Push → subscription lưu DB
- [ ] Trigger cron thủ công → nhận push
- [ ] Telegram message đúng format
- [ ] Notification không gửi trùng (check log)
- [ ] Overdue nhắc lại mỗi ngày

### PWA

- [ ] Install trên iOS Safari → icon Home Screen
- [ ] Mở offline → cache hoạt động
- [ ] Lighthouse PWA score ≥ 90

### Responsive

- [ ] Mobile 375px — layout 1 column
- [ ] Tablet 768px — layout 2 columns
- [ ] Desktop 1280px — sidebar + content

## Commands

```bash
npm run dev        # Local development
npm run build      # Production build
npm run preview    # Preview production
```
