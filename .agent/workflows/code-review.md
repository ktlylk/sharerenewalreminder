---
description: Review code theo chuẩn kiến trúc Page/View/State và best practices
---

# Code Review Workflow

Dùng khi cần review code trước khi merge hoặc sau khi hoàn thành feature.

## Bước 1: Đọc Skills

// turbo

1. Đọc skill `16_code-reviewer` để áp dụng tiêu chuẩn review:

   ```
   Mở file: .agent/skills/16_code-reviewer/SKILL.md
   ```

// turbo
2. Đọc skill `14_clean-code` để kiểm tra code quality:

   ```
   Mở file: .agent/skills/14_clean-code/SKILL.md
   ```

## Bước 2: Checklist Architecture

Kiểm tra từng file thay đổi theo rules:

### Page files (`src/pages/*.js`)

- [ ] Export duy nhất `createXXXPage()`
- [ ] State khởi tạo đúng, update immutable (`{ ...state }`)
- [ ] Event handlers là internal functions, truyền qua props
- [ ] Network requests qua fetcher layer
- [ ] Gọi `view.update(state)` sau mỗi state change
- [ ] KHÔNG access DOM trực tiếp

### View files (`src/views/*.js`)

- [ ] Export duy nhất `createXXXView(props)`
- [ ] Return `{ root, update }`
- [ ] DOM creation trong view function
- [ ] Event handlers nhận từ `props`, KHÔNG tự handle
- [ ] `update(state)` chỉ re-render DOM, KHÔNG mutate state
- [ ] KHÔNG fetch data, KHÔNG xử lý logic business

### Fetcher files (`src/fetchers/*.js`)

- [ ] Import `supabase` từ `api.js`
- [ ] Destructure `{ data, error }` từ mọi query
- [ ] Throw error khi có lỗi
- [ ] KHÔNG dùng `SUPABASE_SERVICE_KEY`

### API routes (`api/*.js`)

- [ ] Dùng `process.env` (không prefix `VITE_`)
- [ ] Dùng `SUPABASE_SERVICE_KEY` (không ANON)
- [ ] Response format `{ data, error }`
- [ ] Input validation server-side
- [ ] Try/catch với error response 500
- [ ] CORS headers

### General

- [ ] Naming convention đúng (camelCase, kebab-case)
- [ ] ES Modules (`import/export`)
- [ ] `const` preferred, `let` khi cần, KHÔNG `var`
- [ ] Comments tiếng Anh, UI text tiếng Việt
- [ ] Lucide SVG icons (KHÔNG emoji/ký tự)
- [ ] Tailwind classes (KHÔNG inline styles)
- [ ] Shoelace components khi phù hợp

## Bước 3: Security Check

// turbo
3. Đọc skill `07_security-audit`:

   ```
   Mở file: .agent/skills/07_security-audit/SKILL.md
   ```

- [ ] Không expose secret keys ra frontend
- [ ] User input được escape khi render (`textContent`)
- [ ] Input validation ở API routes
- [ ] Env vars đúng scope (`VITE_` cho frontend)

## Bước 4: Output

1. Tạo báo cáo review với format:

   ```markdown
   ## Code Review — [Feature/File name]
   
   ### Passed
   - Liệt kê các điểm đạt
   
   ### Issues
   - [ ] Issue 1: mô tả + file + line
   - [ ] Issue 2: mô tả + file + line

   ### Suggestions
   - Đề xuất cải thiện (không bắt buộc)
   ```
