# PHÂN TÍCH GIAO DIỆN (UI/UX) - TRASH BIN FRONTEND

Giao diện ứng dụng Renewal Reminder xây dựng dạng Single Page Application (SPA) qua JS thuần kết hợp Web Components (Shoelace).

## 1. Cập nhật Navigation (`navView.js`)

Thêm mục "Thùng rác" vào cả giao diện Desktop Sidebar và Mobile Bottom Nav.

- **Icon**: `icons.trash`
- **Label**: "Thùng rác"
- **Path**: `/trash`
- *Lưu ý UX*: Với Mobile bottom nav, bổ sung item thứ 4 sẽ thu hẹp không gian, cần đảm bảo test responsive kỹ không bị tràn text.

## 2. Xác thực thao tác xóa (`confirmDialog.js`)

Thông báo cũ cần cập nhật để không làm người dùng e ngại:

- **Cũ**: "Bạn có chắc muốn xóa... Hành động này không thể hoàn tác" (Danger)
- **Mới**: "Dịch vụ sẽ được chuyển vào thùng rác và tự động xóa sau 45 ngày." (Warning / Info format). Đổi nút "Xóa" thành "Chuyển vào thùng rác".

Thêm hai Dialog xác nhận độc lập:

1. `showPermanentDeleteConfirm()`: "Hành động xoá vĩnh viễn không thể khôi phục." (Dành cho xóa trong thùng rác)
2. `showEmptyTrashConfirm()`: "Bạn sắp xóa vĩnh viễn [N] mục." (Dành cho nút Dọn Sạch)

## 3. Page / View mới

### 3.1. `trashView.js` (UI Component)

Kết cấu giao diện:

- Header: Title (Thùng rác) + Nút "Dọn sạch" (nếu có items).
- List Items: Layout thẻ tương tự Dashboard (dùng lại được các class CSS) hoặc list ngắn gọn hơn.
- Trên mỗi thẻ:
  - Hiển thị Timestamp: "Đã xóa X ngày trước" -> "Còn Y ngày bị xóa vĩnh viễn".
  - Hiển thị 2 nút Action (Slot actions): **Khôi phục (Restore)** (Icon: Refresh/Undo) và **Xóa (Delete)** (Icon: Trash - Red).
- Empty State: "Thùng rác trống", Icon Thùng rác rỗng SVG. Cảnh báo chú thích về 45 ngày lưu trữ.

### 3.2. `trashPage.js` (Page Logic)

State manager:

- Khởi động gọi `fetchTrashedRenewals()` từ `renewalsFetcher.js` mới bổ sung.
- Xử lý các Events: `onRestore(id)`, `onPermanentDelete(id)`, `onEmptyTrash()`.
- Cập nhật state trực tiếp để loại bỏ items khỏi DOM sau khi thao tác và hiện Pop-up Toast thành công.

## 4. Xử lý logic tại Endpoint / Data Logic

Để tải riêng bản ghi thùng rác, cần thêm hàm trong Data Fetcher phục vụ UI:

```javascript
export async function fetchTrashedRenewals() {
    const { data, error } = await supabase
        .from('renewals')
        .select('*')
        .eq('is_active', false)
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false }); // Mới xoá lên đầu
    // ...
}
```

Và xuất lộ `restoreRenewal()` và `hardDeleteRenewal()`.
