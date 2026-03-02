---
description: Quy trình gỡ lỗi có hệ thống cho dự án Renewal Reminder
---

# Fixbug Workflow

Quy trình chuẩn khi phát hiện bug hoặc lỗi trong dự án.

## Bước 1: Thu thập thông tin

1. Mô tả bug: hành vi mong đợi vs hành vi thực tế.
2. Xác định scope: Frontend (Page/View), Backend (API), Database, hoặc Notification.
3. Thu thập logs: console errors, network errors, Supabase logs.

## Bước 2: Đọc Skills liên quan

// turbo
4. Đọc skill `10_systematic-debugging` để áp dụng quy trình debug chuẩn:

   ```
   Mở file: .agent/skills/10_systematic-debugging/SKILL.md
   ```

// turbo
5. Đọc skill `11_error-detective` nếu cần truy tìm root cause:

   ```
   Mở file: .agent/skills/11_error-detective/SKILL.md
   ```

## Bước 3: Phân loại bug

| Loại | Nơi kiểm tra | Rule tham khảo |
|------|-------------|----------------|
| UI render sai | `src/views/*.js` | `rules/page-view-state-architecture.md` |
| State không đúng | `src/pages/*.js` | `rules/page-view-state-architecture.md` |
| API trả lỗi | `api/*.js` | `rules/vercel-serverless.md` |
| DB query sai | `src/fetchers/*.js` | `rules/supabase-database.md` |
| Push không nhận | `public/sw.js` | `rules/pwa-service-worker.md` |
| Telegram không gửi | `api/cron/check-renewals.js` | `rules/notification-system.md` |
| Bảo mật | Toàn bộ | `rules/security.md` |

## Bước 4: Fix

1. Xác định file cần sửa.
2. Kiểm tra rules tương ứng trước khi sửa (tránh vi phạm architecture).
3. Sửa lỗi, đảm bảo:
   - Page chỉ xử lý logic, View chỉ render DOM.
   - State update immutable: `state = { ...state, ... }`.
   - Supabase query qua fetcher layer.
   - Input validation ở server-side.

## Bước 5: Verify

1. Test lại flow bị ảnh hưởng.
2. Kiểm tra không có regression ở các flow liên quan.
3. Test responsive (mobile 375px).

## Bước 6: Update docs

1. Chạy workflow `/update-docs` để cập nhật documentation.
2. Ghi vào `TRACK_CHANGELOG.md` với prefix `fix:`.
