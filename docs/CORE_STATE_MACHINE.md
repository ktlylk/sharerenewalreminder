# CORE_STATE_MACHINE — State Machines

Tài liệu này mô tả tất cả state machines trong hệ thống.

---

## 1. Renewal Item State Machine

Vòng đời của 1 mục gia hạn (domain/hosting/SSL).

```mermaid
stateDiagram-v2
    [*] --> Active: Tạo mới

    state Active {
        Safe --> OneMonth: expiry ≤ 30 ngày
        OneMonth --> TwoWeeks: expiry ≤ 14 ngày
        TwoWeeks --> OneWeek: expiry ≤ 7 ngày
        OneWeek --> ThreeDays: expiry ≤ 3 ngày
        ThreeDays --> OneDay: expiry ≤ 1 ngày
        OneDay --> Overdue: expiry < 0 ngày
    }

    Active --> Renewed: User gia hạn
    Renewed --> Active: Reset expiry_date

    Active --> Trashed: User xóa (soft delete)
    Trashed --> Active: User khôi phục (restore)

    Trashed --> [*]: Xóa vĩnh viễn (user hoặc auto-purge 45 ngày)
```

### States

| State | Trigger | Màu | Notification? |
|---|---|---|---|
| `safe` | expiry > 30 ngày | ⚪ `#9CA3AF` | ❌ |
| `1month` | expiry ≤ 30 ngày | 🟢 `#22C55E` | ✅ 1 lần |
| `2weeks` | expiry ≤ 14 ngày | 🟥 `#3B82F6` | ✅ 1 lần |
| `1week` | expiry ≤ 7 ngày | 🟡 `#EAB308` | ✅ 1 lần |
| `3days` | expiry ≤ 3 ngày | 🟠 `#F97316` | ✅ 1 lần |
| `1day` | expiry ≤ 1 ngày | 🔴 `#EF4444` | ✅ 1 lần |
| `overdue` | expiry < 0 ngày | 🔴 `#DC2626` | ✅ Mỗi ngày |
| `renewed` | User gia hạn | 🟣 Transitional | Reset logs |
| `trashed` | User xóa (soft delete) | ⚫ Hidden | ❌ |

### Transitions

| From | To | Trigger | Side Effects |
|---|---|---|---|
| `*` → `active` | `safe` | Tạo mới renewal | Insert DB |
| `safe` → `1month` | - | Cron check (daily) | Send notification |
| `1month` → `2weeks` | - | Cron check | Send notification |
| `2weeks` → `1week` | - | Cron check | Send notification |
| `1week` → `3days` | - | Cron check | Send notification |
| `3days` → `1day` | - | Cron check | Send notification |
| `1day` → `overdue` | - | Cron check | Send notification daily |
| `any` → `renewed` | - | User nhấn "Gia hạn" | Insert history, update expiry |
| `renewed` → `safe` | - | Tự động | Reset notification_log |
| `any` → `trashed` | - | User nhấn "Xóa" | `is_active = false, deleted_at = NOW()` + audit log |
| `trashed` → `active` | - | User nhấn "Khôi phục" | `is_active = true, deleted_at = null` + audit log |
| `trashed` → `[*]` | - | User xóa vĩnh viễn / Auto-purge 45 ngày | Hard DELETE + cascade |

---

## 2. Notification State Machine

Vòng đời của 1 notification cho 1 renewal.

```mermaid
stateDiagram-v2
    [*] --> Pending: Cron detect level change

    Pending --> CheckLog: Kiểm tra notification_log
    
    state CheckLog {
        [*] --> AlreadySent: Đã gửi level này
        [*] --> NotSent: Chưa gửi
    }

    CheckLog --> Skipped: AlreadySent
    CheckLog --> Sending: NotSent

    state Sending {
        [*] --> WebPush: if webpush enabled
        [*] --> Telegram: if telegram enabled
        WebPush --> Sent
        Telegram --> Sent
    }

    Sending --> Logged: Insert notification_log
    Logged --> [*]

    Skipped --> [*]
```

### Dedup Rules

| Level | Unique constraint | Gửi lặp? |
|---|---|---|
| `1month` | 1 lần per (renewal, channel) | ❌ |
| `2weeks` | 1 lần per (renewal, channel) | ❌ |
| `1week` | 1 lần per (renewal, channel) | ❌ |
| `3days` | 1 lần per (renewal, channel) | ❌ |
| `1day` | 1 lần per (renewal, channel) | ❌ |
| `overdue` | 1 lần per ngày per (renewal, channel) | ✅ Mỗi ngày |

### Reset

Khi user gia hạn → `DELETE FROM notification_log WHERE renewal_id = $1` → cycle mới bắt đầu.

---

## 3. Push Subscription State Machine

Vòng đời push subscription của browser.

```mermaid
stateDiagram-v2
    [*] --> Unsubscribed: App load lần đầu

    Unsubscribed --> PermissionPrompt: requestPermission()
    
    PermissionPrompt --> Denied: User từ chối
    PermissionPrompt --> Subscribing: User cho phép

    Subscribing --> Subscribed: pushManager.subscribe() OK
    Subscribing --> Failed: Lỗi subscribe

    Subscribed --> SavedToDB: POST /api/push/subscribe
    SavedToDB --> Active: Sẵn sàng nhận push

    Active --> Expired: Subscription hết hạn
    Expired --> Subscribing: Re-subscribe

    Active --> Unsubscribed: User tắt trong Settings

    Denied --> [*]: Không thể push
    Failed --> Unsubscribed: Retry later
```

---

## 4. App View State Machine

Navigation giữa các view trong SPA.

```mermaid
stateDiagram-v2
    [*] --> Dashboard: App load

    Dashboard --> RenewalForm: Nhấn "Thêm mới"
    Dashboard --> RenewalDetail: Nhấn vào card
    Dashboard --> Analytics: Nhấn tab Analytics
    Dashboard --> TrashBin: Nhấn tab Thùng rác
    Dashboard --> Settings: Nhấn tab Settings
    Dashboard --> Account: Nhấn tab Tài khoản

    RenewalDetail --> RenewalForm: Nhấn "Sửa"
    RenewalDetail --> RenewModal: Nhấn "Gia hạn"
    RenewalDetail --> HistoryView: Nhấn "Lịch sử"
    RenewalDetail --> Dashboard: Nhấn Back

    RenewalForm --> Dashboard: Save / Cancel
    RenewModal --> RenewalDetail: Save / Cancel
    HistoryView --> RenewalDetail: Nhấn Back
    Analytics --> Dashboard: Nhấn Back
    TrashBin --> Dashboard: Nhấn Back
    Settings --> Dashboard: Nhấn Back
    Account --> Dashboard: Nhấn Back
```

### Views

| View | Route | Component |
|---|---|---|
| Login | `/login` | `loginPage.js` |
| Dashboard | `/` | `dashboardPage.js` |
| Thêm/Sửa | `/renewal/new` hoặc `/renewal/:id/edit` | `renewalFormPage.js` |
| Chi tiết | `/renewal/:id` | `renewalDetailPage.js` |
| Gia hạn | Modal overlay | `renewFormView.js` |
| Analytics | `/analytics` | `analyticsPage.js` |
| Thùng rác | `/trash` | `trashPage.js` |
| Settings | `/settings` | `settingsPage.js` |
| Tài khoản | `/account` | `accountPage.js` |

---

## 5. Auth State Machine

Vòng đời xác thực người dùng.

```mermaid
stateDiagram-v2
    [*] --> CheckSession: App load

    CheckSession --> Login: Không có session
    CheckSession --> Authenticated: Có session hợp lệ

    state Login {
        [*] --> Credentials: Nhập email + password
        Credentials --> VerifyPassword: Submit
        VerifyPassword --> OTPSent: Password đúng → gửi OTP
        VerifyPassword --> Credentials: Password sai
        OTPSent --> VerifyOTP: Nhập mã OTP
        VerifyOTP --> Authenticated: OTP đúng
        VerifyOTP --> OTPSent: OTP sai
    }

    Authenticated --> [*]: signOut → redirect /login
```
