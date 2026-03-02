---
description: Đánh giá tổng thể dự án về tiến độ, chất lượng, và tình trạng
---

# Project Review Workflow

Chạy workflow này định kỳ (mỗi phase hoàn thành) hoặc khi cần đánh giá tổng thể dự án.

## Bước 1: Kiểm tra tiến độ

1. Mở `docs/TRACK_STATUS.md` — xem progress checklist.
2. Mở `docs/TRACK_BLUEPRINT.md` — xem roadmap phase nào đang thực hiện.
3. Mở `docs/TRACK_CHANGELOG.md` — xem các thay đổi gần đây.

## Bước 2: Kiểm tra Architecture

// turbo
4. Đọc skill `17_software-architecture`:

   ```
   Mở file: .agent/skills/17_software-architecture/SKILL.md
   ```

1. Kiểm tra các điểm sau:

### File Structure

- [ ] Folders `pages/`, `views/`, `fetchers/`, `lib/` đúng cấu trúc
- [ ] Mỗi Page có View tương ứng
- [ ] Mỗi API route có fetcher tương ứng
- [ ] Không có file orphan (không được import)

### Architecture Compliance

- [ ] Tất cả Pages tuân thủ `createXXXPage()` pattern
- [ ] Tất cả Views tuân thủ `createXXXView(props)` pattern
- [ ] State updates đều immutable
- [ ] Events đều truyền qua props
- [ ] Không có DOM access ngoài View

### Dependency Health

- [ ] `package.json` — dependencies up-to-date
- [ ] Không có unused dependencies
- [ ] Không có security vulnerabilities (`npm audit`)

## Bước 3: Kiểm tra Code Quality

// turbo
6. Đọc skill `15_code-refactoring-refactor-clean`:

   ```
   Mở file: .agent/skills/15_code-refactoring-refactor-clean/SKILL.md
   ```

1. Kiểm tra:

- [ ] Không có code duplication lớn
- [ ] Functions ngắn gọn, single responsibility
- [ ] Error handling nhất quán (`{ data, error }`)
- [ ] Naming convention nhất quán
- [ ] Comments hữu ích (không dư thừa)

## Bước 4: Kiểm tra Security

// turbo
8. Đọc skill `07_security-audit`:

   ```
   Mở file: .agent/skills/07_security-audit/SKILL.md
   ```

1. Checklist bảo mật:

- [ ] Không có secrets trong source code
- [ ] Environment variables đúng scope
- [ ] Input validation ở tất cả API routes
- [ ] XSS prevention (không innerHTML user data)
- [ ] Supabase RLS (production)

## Bước 5: Kiểm tra UX/Performance

- [ ] Lighthouse PWA score >= 90
- [ ] Lighthouse Performance score >= 80
- [ ] Responsive: mobile (375px), tablet (768px), desktop (1280px)
- [ ] Dark theme nhất quán
- [ ] Touch targets >= 44px
- [ ] Loading states cho async operations
- [ ] Error states cho failed requests

## Bước 6: Kiểm tra Documentation

- [ ] `docs/README.md` — links đúng, không có broken links
- [ ] `CORE_*.md` — phản ánh đúng code hiện tại
- [ ] `ARCH_*.md` — file structure, dependencies đúng
- [ ] `MODULE_*.md` — logic đúng
- [ ] `GOV_*.md` — rules đang được tuân thủ
- [ ] `OPS_*.md` — deployment guide còn chính xác
- [ ] `.agent/README.md` — context đúng cho AI agent mới
- [ ] `.agent/rules/` — rules phản ánh đúng code hiện tại

## Bước 7: Output

1. Tạo báo cáo review trong `docs/REF_PROJECT_REVIEWS.md`:

```markdown
## Project Review — [Date]

### Summary
- Phase hiện tại: X/6
- Tasks hoàn thành: X/Y
- Overall health: Good / Warning / Critical

### Scores
| Area | Score | Notes |
|------|-------|-------|
| Architecture | /10 | |
| Code Quality | /10 | |
| Security | /10 | |
| UX/Performance | /10 | |
| Documentation | /10 | |

### Action Items
- [ ] Priority 1: ...
- [ ] Priority 2: ...

### Risks
- Risk 1: ...
```

1. Cập nhật `docs/TRACK_STATUS.md` với kết quả review.
