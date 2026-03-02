# CORE_PROJECT — Tổng quan dự án

> **Renewal Reminder App** — Quản lý gia hạn hosting, domain, SSL với hệ thống thông báo tự động.

## Vấn đề

Quản lý nhiều hosting và tên miền cho nhiều khách hàng. Dễ quên gia hạn, dẫn đến:

- Hosting/domain hết hạn → website khách hàng down
- Mất uy tín, mất khách hàng
- Phải trả phí phạt hoặc mất domain

## Giải pháp

**PWA (Progressive Web App)** với:

- Cảnh báo đa kênh: **Web Push** + **Telegram Bot**
- Cron job tự động kiểm tra hàng ngày
- Lịch sử gia hạn + theo dõi chi phí
- Cài trực tiếp lên Home Screen như native app

## Tech Stack

| Layer | Công nghệ | Chi phí |
|---|---|---|
| Frontend | Vite + Vanilla JS (PWA) | $0 |
| CSS | Tailwind CSS v4 | $0 |
| Icons | Lucide Icons (SVG inline) | $0 |
| Components | Shoelace (Web Components) | $0 |
| Backend | Vercel Serverless Functions | $0 |
| Database | Supabase PostgreSQL (Singapore) | $0 |
| Push | Web Push (VAPID) | $0 |
| Telegram | Telegram Bot API | $0 |
| Cron | Vercel Cron Jobs | $0 |

## Tại sao PWA?

| Tiêu chí | Native iOS | PWA |
|---|---|---|
| Cần Mac/Xcode | ✅ Bắt buộc | ❌ Không cần |
| Phí Apple Developer | $99/năm | $0 |
| App Store review | 1-7 ngày | Không cần |
| Cross-platform | ❌ iOS only | ✅ iOS + Android + Desktop |
| Push Notification | ✅ | ✅ (iOS 16.4+) |
| Offline | ✅ | ✅ (Service Worker) |

## Tính năng

### Core

1. 📊 **Dashboard** — tổng quan renewals theo urgency
2. ✏️ **CRUD Renewal** — thêm/sửa/xóa hosting, domain, SSL
3. 🔔 **Push Notification** — Web Push tự động theo mốc thời gian
4. 📱 **Telegram Notification** — gửi cảnh báo song song qua Telegram
5. 🔍 **Tìm kiếm & Lọc** — theo khách hàng, loại, trạng thái

### Advanced

1. 🔄 **Renewal History** — lịch sử gia hạn với chi phí/thời hạn riêng mỗi lần
2. 📊 **Cost Analytics** — tổng chi phí theo tháng/năm/khách hàng/loại
3. 💾 **Export/Import** — backup dữ liệu JSON
4. ⚙️ **Multi-channel Settings** — bật/tắt Web Push và Telegram riêng
5. 📱 **PWA Install** — cài lên iOS/Android Home Screen

### Tương lai

- Multi-user & phân quyền
- Email notification summary hàng tuần
- Calendar view hiển thị lịch hết hạn
- Invoice/Receipt kèm mỗi lần gia hạn
