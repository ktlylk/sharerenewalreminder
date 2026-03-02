# MODULE_AUTH — Module xác thực người dùng

> Module: **User Authentication** | Provider: **Supabase Auth (Built-in)**
> Trạng thái: 📋 Đã nghiên cứu — chưa triển khai

## Tổng quan

Module xác thực (authentication) bảo vệ API khỏi truy cập trái phép và là nền tảng cho tính năng multi-user trong tương lai.

### Vấn đề hiện tại

| Nguy cơ | Mô tả |
|---|---|
| API không bảo vệ | Bất kỳ ai biết URL `/api/renewals` đều CRUD được toàn bộ data |
| CORS mở hoàn toàn | `Access-Control-Allow-Origin: *` — mọi origin truy cập được |
| Bypass RLS | Backend dùng `SUPABASE_SERVICE_KEY` — bỏ qua Row-Level Security |
| Không phân biệt user | Mọi data thuộc 1 pool chung, không có `user_id` |

### Giải pháp chọn

**Supabase Auth** — built-in trong `@supabase/supabase-js` (đã dùng).

| Tiêu chí | Chi tiết |
|---|---|
| Dependency mới | **0** — đã bundled sẵn |
| Free tier | 50,000 MAU, unlimited auth requests |
| Auth methods | Email/Password, Magic Link, OAuth (Google, GitHub) |
| JWT management | Auto-managed, auto-refresh mỗi ~55 phút |
| RLS integration | Native — `auth.uid()` dùng trực tiếp trong policy |

---

## Auth Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant SB as Supabase Auth
    participant API as Vercel API
    participant DB as Supabase DB

    Note over U,DB: Đăng nhập
    U->>FE: Nhập email + password
    FE->>SB: supabase.auth.signInWithPassword()
    SB-->>FE: Session (JWT access_token + refresh_token)
    FE->>FE: Lưu session (localStorage auto)
    FE->>FE: Redirect → Dashboard

    Note over U,DB: API Call (có auth)
    FE->>API: GET /api/renewals (Header: Authorization: Bearer <JWT>)
    API->>API: Verify JWT → extract user_id
    API->>DB: SELECT * FROM renewals WHERE user_id = $1
    DB-->>API: Data (scoped)
    API-->>FE: { data, error: null }

    Note over U,DB: Đăng xuất
    U->>FE: Nhấn "Đăng xuất"
    FE->>SB: supabase.auth.signOut()
    FE->>FE: Clear session + redirect → Login
```

## Components cần tạo

### Frontend (Page/View/State pattern)

| Component | Loại | Mô tả |
|---|---|---|
| `loginPage.js` | Page | Logic đăng nhập: validate, call auth, redirect |
| `loginView.js` | View | Form UI: email, password, nút login, link register |
| `registerPage.js` | Page | Logic đăng ký (optional, multi-user) |
| `registerView.js` | View | Form đăng ký UI |
| `authGuard.js` | Lib | Middleware kiểm tra session, redirect nếu chưa login |
| `authState.js` | Lib | Quản lý auth state, onAuthStateChange listener |

### Backend (API routes)

| File | Method | Mô tả |
|---|---|---|
| Tất cả `api/*.js` | ALL | Thêm auth middleware verify JWT |
| _Không cần_ `/api/auth/*` | — | Supabase Auth xử lý trực tiếp (không qua API route) |

---

## Hai kịch bản triển khai

### Kịch bản A: Single-User Protection ⭐ Khuyến nghị

> Bảo vệ API, 1 user admin duy nhất. **~4-6 giờ**.

- Không thay đổi schema database
- Không cần migration `user_id`
- Dữ liệu hiện có giữ nguyên
- CORS restrict origin

### Kịch bản B: Multi-User Full Auth

> Mỗi user có data riêng, phân quyền. **~10-15 giờ thêm**.

- Thêm `user_id` vào `renewals`, `push_subscriptions`
- Bật RLS policies
- Trang đăng ký + quản lý profile
- Data migration cho records cũ

---

## Xem thêm

- [AUTH_ARCHITECTURE.md](./AUTH_ARCHITECTURE.md) — Kiến trúc chi tiết
- [AUTH_DATABASE.md](./AUTH_DATABASE.md) — Schema changes & RLS policies
- [AUTH_API_SECURITY.md](./AUTH_API_SECURITY.md) — API middleware & CORS
- [AUTH_FRONTEND.md](./AUTH_FRONTEND.md) — UI components & auth state
- [AUTH_PERFORMANCE.md](./AUTH_PERFORMANCE.md) — Hiệu suất & tương thích
- [AUTH_IMPLEMENTATION_PLAN.md](./AUTH_IMPLEMENTATION_PLAN.md) — Kế hoạch triển khai
