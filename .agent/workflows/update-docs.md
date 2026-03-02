---
description: Cập nhật documentation sau khi thay đổi code hoặc tính năng
---

# Update Docs Workflow

Chạy workflow này sau mỗi lần thay đổi code, thêm tính năng, hoặc sửa lỗi quan trọng.

## Các bước thực hiện

1. Xác định phạm vi thay đổi: file nào được sửa, tính năng nào bị ảnh hưởng.

2. Cập nhật docs theo prefix tương ứng:

   | Thay đổi | File cần update |
   |----------|-----------------|
   | Thêm/sửa tính năng | `docs/CORE_FEATURES.md` |
   | Thay đổi kiến trúc | `docs/CORE_ARCHITECTURE.md`, `docs/ARCH_TECHNICAL_SPECS.md` |
   | Thay đổi database | `docs/CORE_DATABASE.md` |
   | Thay đổi state/flow | `docs/CORE_STATE_MACHINE.md` |
   | Thay đổi integrations | `docs/ARCH_INTEGRATIONS.md` |
   | Thay đổi notification | `docs/MODULE_NOTIFICATION.md` |
   | Thay đổi renewal logic | `docs/MODULE_RENEWAL.md` |
   | Thay đổi coding rules | `docs/GOV_CODING_STANDARDS.md` |
   | Thay đổi UI/UX | `docs/GOV_UX_GUIDELINES.md` |
   | Thay đổi deploy | `docs/OPS_DEPLOYMENT.md` |

3. Cập nhật `docs/TRACK_CHANGELOG.md` — ghi lại thay đổi với format:

   ```markdown
   ## [version] — YYYY-MM-DD
   ### Added / Changed / Fixed / Removed
   - Mô tả ngắn gọn
   ```

4. Cập nhật `docs/TRACK_STATUS.md` — đánh dấu `[x]` cho task hoàn thành.

5. Cập nhật `docs/TRACK_BLUEPRINT.md` — đánh dấu `[x]` cho step hoàn thành.

6. Nếu có quyết định kiến trúc mới, thêm ADR vào `docs/TRACK_DECISIONS.md`.

7. Cập nhật `.agent/README.md` nếu tech stack hoặc quy trình thay đổi.

8. Cập nhật `docs/CORE_AI_CONTEXT.md` nếu có thay đổi quan trọng mà AI agent cần biết.

## Checklist trước khi kết thúc

- [ ] Tất cả docs liên quan đã được cập nhật
- [ ] TRACK_CHANGELOG.md đã ghi nhận thay đổi
- [ ] TRACK_STATUS.md phản ánh đúng tiến độ
- [ ] Không có thông tin cũ/sai trong docs
