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

## ADR-007: Dual Theme (Dark Default + Light Mode)

- **Ngày**: 02/03/2026
- **Trạng thái**: ✅ Accepted
- **Lý do**: Hỗ trợ cả light và dark mode tăng accessibility, user preference. Dùng CSS custom properties (`:root` light + `.dark` override) thay vì Tailwind `dark:` variant để tránh duplicate.
- **Implementation**: `src/lib/theme.js` quản lý toggle, lưu `localStorage`, sync Shoelace theme class
- **Trade-off**: Semantic colors dùng `var(--color-*)` thay vì Tailwind utility trực tiếp cho bg/text/border
