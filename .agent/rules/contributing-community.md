# Contributing & Community Rules

## Dự án: Renewal Reminder (OSS)

> Quy tắc quản lý đóng góp từ cộng đồng và maintain dự án mã nguồn mở.

## Git Workflow

```
main ← production-ready, protected branch
  └── feature/xxx ← tính năng mới
  └── fix/xxx     ← sửa bug
  └── docs/xxx    ← cập nhật tài liệu
  └── deploy      ← deploy branch (Vercel auto-deploy)
```

## Commit Convention (Conventional Commits)

```bash
# ✅ Format: type(scope): description
feat(dashboard): add cost analytics chart
fix(cron): prevent duplicate notifications
docs(readme): add deployment alternatives
refactor(fetcher): extract common error handling
style(css): fix mobile responsive layout
chore(deps): update supabase-js to v2.99

# ❌ Bad commits
"fix stuff"
"update"
"WIP"
```

## PR Template (CONTRIBUTING.md)

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation
- [ ] Refactoring

## Checklist
- [ ] Code follows project conventions
- [ ] Self-review completed
- [ ] Documentation updated (if needed)
- [ ] No console.log left
- [ ] Tested on mobile
```

## Issue Labels

| Label | Color | Mô tả |
|-------|-------|-------|
| `bug` | `#d73a4a` | Lỗi cần sửa |
| `enhancement` | `#a2eeef` | Tính năng mới |
| `documentation` | `#0075ca` | Cập nhật docs |
| `good first issue` | `#7057ff` | Phù hợp người mới |
| `help wanted` | `#008672` | Cần hỗ trợ cộng đồng |
| `duplicate` | `#cfd3d7` | Trùng issue khác |
| `wontfix` | `#ffffff` | Không sửa |

## Rules

| Rule | Mô tả |
|------|-------|
| Conventional commits | Bắt buộc dùng format `type(scope): description` |
| PR required | Không push trực tiếp lên `main` |
| Code review | Mọi PR phải được review trước khi merge |
| Issue first | Feature mới nên có issue trước khi code |
| English in code | Code + commit message bằng tiếng Anh |
| No secrets | Không commit `.env`, API keys, tokens |
| Test before PR | Chạy `npm run build` pass trước khi tạo PR |
| Update docs | Thay đổi feature → cập nhật docs tương ứng |
| Responsive check | UI changes phải test trên mobile |
| License header | Không cần license header trong mỗi file (MIT toàn project) |

## Code of Conduct

```markdown
# Nguyên tắc cộng đồng
1. Tôn trọng mọi người, bất kể kinh nghiệm
2. Feedback mang tính xây dựng
3. Chấp nhận sự đa dạng trong cách tiếp cận
4. Focus vào vấn đề, không phải cá nhân
5. Hỗ trợ người mới bắt đầu
```
