# REF_AI_HANDOVER — Bàn giao cho AI Agent mới

> Đọc file này khi bắt đầu session mới để hiểu nhanh dự án.

## Quick Start

1. Đọc [CORE_PROJECT.md](./CORE_PROJECT.md) — hiểu vấn đề & giải pháp
2. Đọc [CORE_ARCHITECTURE.md](./CORE_ARCHITECTURE.md) — hiểu kiến trúc
3. Đọc [CORE_AI_CONTEXT.md](./CORE_AI_CONTEXT.md) — quy ước code
4. Đọc [ARCH_TECHNICAL_SPECS.md](./ARCH_TECHNICAL_SPECS.md) — file structure

## Trạng thái hiện tại

Xem [TRACK_STATUS.md](./TRACK_STATUS.md)

## Lưu ý quan trọng

- **Vanilla JS** — không dùng React/Vue/Angular
- **Supabase** — dùng JS client, không raw SQL ở frontend
- **Vercel** — API routes trong `/api`, cron trong `vercel.json`
- **PWA** — Service Worker cho push events + offline
- **Vietnamese UI** — text hiển thị tiếng Việt, code tiếng Anh
