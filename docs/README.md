# Renewal Reminder App — Documentation Hub

> App quản lý gia hạn hosting, domain, SSL với hệ thống thông báo tự động.
> Deploy miễn phí trên Vercel + Supabase. PWA cài trên iOS/Android.

## 📁 Cấu trúc tài liệu

Tài liệu được tổ chức theo tiêu chuẩn **Prefix Naming Convention**:

### CORE_ — Nền tảng dự án

| File | Nội dung |
|---|---|
| [CORE_PROJECT.md](./CORE_PROJECT.md) | Tổng quan dự án, vấn đề & giải pháp |
| [CORE_ARCHITECTURE.md](./CORE_ARCHITECTURE.md) | Kiến trúc hệ thống, tech stack, request flows |
| [CORE_DATABASE.md](./CORE_DATABASE.md) | Database schema, ER diagram, indexes, queries |
| [CORE_FEATURES.md](./CORE_FEATURES.md) | Đặc tả chi tiết 10 tính năng (fields, validation, logic) |
| [CORE_STATE_MACHINE.md](./CORE_STATE_MACHINE.md) | State machines: Renewal, Notification, Push, Navigation |
| [CORE_AI_CONTEXT.md](./CORE_AI_CONTEXT.md) | Context cho AI Agent khi làm việc với dự án |

### ARCH_ — Kiến trúc chi tiết

| File | Nội dung |
|---|---|
| [ARCH_INTEGRATIONS.md](./ARCH_INTEGRATIONS.md) | Tích hợp Supabase, Vercel, Web Push, Telegram |
| [ARCH_TECHNICAL_SPECS.md](./ARCH_TECHNICAL_SPECS.md) | File structure, tech specs chi tiết |

### MODULE_ — Các module chức năng

| File | Nội dung |
|---|---|
| [MODULE_NOTIFICATION.md](./MODULE_NOTIFICATION.md) | Hệ thống thông báo Push + Telegram |
| [MODULE_RENEWAL.md](./MODULE_RENEWAL.md) | Module gia hạn, lịch sử, reminder levels |
| [User Authentication/](./User%20Authentication/) | Module xác thực — Supabase Auth, JWT, RLS (7 files) |

### GOV_ — Quy chuẩn

| File | Nội dung |
|---|---|
| [GOV_CODING_STANDARDS.md](./GOV_CODING_STANDARDS.md) | Quy chuẩn code, naming, style |
| [GOV_UX_GUIDELINES.md](./GOV_UX_GUIDELINES.md) | Quy chuẩn UI/UX, responsive, colors |

### OPS_ — Vận hành

| File | Nội dung |
|---|---|
| [OPS_DEPLOYMENT.md](./OPS_DEPLOYMENT.md) | Hướng dẫn deploy Vercel + Supabase + Telegram Bot |
| [OPS_TESTING.md](./OPS_TESTING.md) | Chiến lược testing & QA |

### REF_ — Tài liệu tham khảo

| File | Nội dung |
|---|---|
| [REF_DATABASE_COMPARISON.md](./REF_DATABASE_COMPARISON.md) | So sánh database cho Việt Nam |
| [REF_AI_HANDOVER.md](./REF_AI_HANDOVER.md) | Hướng dẫn bàn giao cho AI Agent mới |

### TRACK_ — Theo dõi tiến độ

| File | Nội dung |
|---|---|
| [TRACK_STATUS.md](./TRACK_STATUS.md) | Trạng thái hiện tại của dự án |
| [TRACK_CHANGELOG.md](./TRACK_CHANGELOG.md) | Lịch sử thay đổi |
| [TRACK_DECISIONS.md](./TRACK_DECISIONS.md) | Các quyết định kiến trúc đã chọn |

### skills/ — Agent Skills Setup

| File | Nội dung |
|---|---|
| [skills/setup_skills.md](./skills/setup_skills.md) | Hướng dẫn cài đặt AI Agent Skills |
| [skills/setup_skills.py](./skills/setup_skills.py) | Script tự động cài đặt skills |
