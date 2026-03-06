# Open Source Documentation Rules

## Dự án: Renewal Reminder (OSS)

> Quy tắc bắt buộc khi viết documentation cho open-source community.

## Ngôn ngữ

| Loại | Ngôn ngữ | Lý do |
|------|----------|-------|
| README.md | **English** | Tiếp cận cộng đồng quốc tế |
| CONTRIBUTING.md | **English** | Chuẩn OSS toàn cầu |
| docs/ hướng dẫn | **Vietnamese + English** | Bilingual, VN là primary audience |
| Code comments | **English** | Chuẩn dự án hiện tại |
| UI strings | **Vietnamese** | Giữ nguyên |

## README Structure (bắt buộc)

```markdown
# Project Name
> One-line description (English)

## Key Features    ← Tính năng nổi bật
## Quick Start     ← Setup trong < 5 phút
## Tech Stack      ← Bảng công nghệ
## Deployment      ← Link đến DEPLOY_ALTERNATIVES.md
## Contributing    ← Link đến CONTRIBUTING.md
## License         ← MIT
```

## File Naming cho Docs

| File | Pattern | Vị trí |
|------|---------|--------|
| Guides | `UPPER_SNAKE.md` | `docs/` |
| Deploy guides | `DEPLOY_XXX.md` | `docs/` |
| User guide | `USER_GUIDE.html` | `public/docs/` |
| Changelog | `TRACK_CHANGELOG.md` | `docs/` |

## .env.example Rules

```env
# ✅ Mỗi biến PHẢI có comment giải thích
# Supabase — Database connection (BẮT BUỘC)
# Tạo tại: https://supabase.com → Settings → API
VITE_SUPABASE_URL=

# ❌ Không để biến trống không comment
VITE_SUPABASE_URL=
```

## Anti-patterns

```markdown
<!-- ❌ Docs chỉ tiếng Việt, không ai ngoài VN đọc được -->
# Hướng dẫn cài đặt
Bước 1: Clone repo

<!-- ✅ Bilingual hoặc English-first -->
# Getting Started / Bắt đầu
Step 1 / Bước 1: Clone repository

<!-- ❌ Giả sử người đọc biết Supabase -->
"Tạo project và lấy key"

<!-- ✅ Link trực tiếp + screenshot position -->
"Go to [supabase.com](https://supabase.com) → New Project →
 Region: Singapore → Settings → API → copy URL and anon key"

<!-- ❌ Chỉ support 1 platform -->
"Deploy lên Vercel"

<!-- ✅ Gợi ý alternatives -->
"Deploy to Vercel (recommended) or see [alternatives](docs/DEPLOY_ALTERNATIVES.md)"
```

## Rules

| Rule | Mô tả |
|------|-------|
| English-first README | README.md viết tiếng Việt, có thể thêm EN section |
| Bilingual docs | Docs chuyên sâu dùng song ngữ EN/VN |
| Link everything | Mọi service bên ngoài PHẢI có link trực tiếp |
| Copy-pasteable | Mọi command PHẢI copy-paste được ngay |
| Platform-agnostic | Không giả sử user dùng Vercel+Supabase, gợi ý alternatives |
| Env documentation | Mỗi env var có comment: mô tả + cách lấy + required/optional |
| No private info | Không commit `.env`, tokens, keys vào repo |
| MIT License | Tất cả code PHẢI dưới MIT license |
| CONTRIBUTING.md | Bắt buộc có hướng dẫn đóng góp |
