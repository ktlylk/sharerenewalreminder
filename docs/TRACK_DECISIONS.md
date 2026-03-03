# TRACK_DECISIONS — Architecture Decision Records

## ADR-001: PWA thay vì Native iOS

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Không cần Mac/Xcode, không tốn $99/năm, cross-platform, dev nhanh hơn
- **Trade-off**: Push notification hạn chế hơn trên iOS (cần 16.4+)

## ADR-002: Supabase PostgreSQL (Singapore)

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Singapore gần VN (~20-50ms), free 500MB, JS client tốt, auto REST API
- **Alternatives**: Neon (cold start 350ms), Turso (SQLite, không có Singapore)

## ADR-003: Vercel cho Hosting + API + Cron

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Free tier đủ dùng, serverless functions + cron built-in, tích hợp GitHub
- **Trade-off**: API function có cold start ~200ms

## ADR-004: Dual-channel Notification (Push + Telegram)

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Web Push cho browser, Telegram cho mobile fallback + group sharing
- **Trade-off**: Phải maintain 2 kênh, user cần setup Telegram Bot

## ADR-005: Vanilla JS thay vì React/Vue

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: App đơn giản, ít component, bundle nhỏ hơn, không cần state management phức tạp
- **Trade-off**: Code UI dài hơn, không có component lifecycle tự động

## ADR-006: Tailwind CSS v4 + Lucide Icons + Shoelace

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Tailwind cho rapid styling + dark mode + responsive sẵn. Lucide cho SVG icons sạch (không dùng emoji). Shoelace (Web Components) cho pre-built components tương thích Vanilla JS.
- **Alternatives**: Custom CSS (chậm), Open Props (ít ecosystem), Bootstrap (nặng, cũ)
- **Trade-off**: Thêm dependencies, cần build step cho Tailwind

## ADR-007: Dual Theme (Light Default + Dark Mode)

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Hỗ trợ cả light và dark mode tăng accessibility, user preference. Dùng CSS custom properties (`:root` light + `.dark` override) thay vì Tailwind `dark:` variant để tránh duplicate.
- **Implementation**: `src/lib/theme.js` quản lý toggle, lưu `localStorage`, sync Shoelace theme class
- **Trade-off**: Semantic colors dùng `var(--color-*)` thay vì Tailwind utility trực tiếp cho bg/text/border

## ADR-008: Soft Delete + Trash Bin (45-day Grace Period)

- **Ngày**: 03/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Tránh mất data do thao tác nhầm. Items soft delete vào thùng rác 45 ngày trước khi bị auto-purge. User có thể restore bất kỳ lúc nào trong grace period.
- **Implementation**: Dual-column `is_active = false` + `deleted_at = NOW()`. Auto-purge qua Vercel Cron (`api/cron/check-renewals.js`) chạy hàng ngày.
- **Alternatives**: Hard delete trực tiếp (đơn giản hơn nhưng mất data), undo pattern (phức tạp UX)
- **Trade-off**: Thêm 1 column DB, cần migration, UI phức tạp hơn (trash page, 3 loại confirm dialog)

## ADR-009: Push Subscription via Supabase Client (không qua API Route)

- **Ngày**: 03/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Vercel serverless functions không chạy được trong Vite dev server. Dùng Supabase client trực tiếp từ frontend nhất quán với pattern của các fetchers khác.
- **Implementation**: `src/push.js` gọi `supabase.from('push_subscriptions').upsert()` thay vì `fetch('/api/push/subscribe')`
- **Trade-off**: Frontend dùng `anon_key` thay vì `service_role_key` → cần RLS policy
- **Mitigation**: RLS cho phép anon chỉ insert/delete, service_role full access

## ADR-010: Telegram Retry + Rate Limit Handling

- **Ngày**: 03/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Telegram API có rate limit (30 msg/s). Cron job gửi many messages → cần retry khi bị 429.
- **Implementation**: `api/lib/telegram.js` retry 1 lần + đọc `retry_after` từ 429 response
- **Trade-off**: Tăng latency khi retry, nhưng đảm bảo không mất message

## ADR-011: 2-Step Authentication (Password + OTP Email)

- **Ngày**: 03/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Bảo mật cao hơn password-only. Supabase hỗ trợ OTP qua email sẵn. 2FA bắt buộc đảm bảo chỉ admin truy cập được.
- **Implementation**: Step 1: `signInWithPassword` → Step 2: `verifyOtp(type: 'email')`. Dùng `_suppressEvents` flag ngăn auth state change giữa 2 step.
- **Alternatives**: Magic link (chậm hơn, phải đợi email), TOTP app (phức tạp setup)
- **Trade-off**: Login chậm hơn (2 step), phụ thuộc vào email delivery speed

## ADR-012: Account Page tách từ Settings

- **Ngày**: 03/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Settings page quá dài khi gộp app config + account management. Tách ra giúp UX rõ ràng hơn. Account = profile/security, Settings = app config.
- **Implementation**: `accountView.js` + `accountPage.js`, route `/account`, nav item cuối cùng
- **Trade-off**: Thêm 1 page + nav item, code duplication nhỏ (handlers pattern)


