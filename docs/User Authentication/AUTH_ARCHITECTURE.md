# AUTH_ARCHITECTURE — Kiến trúc xác thực

> Skill refs: `software-architecture`, `backend-security-coder`, `api-design-principles`

## Kiến trúc tổng quan

```mermaid
graph TB
    subgraph "Frontend — Vercel Static"
        A[Login Page] -->|auth| B[Supabase Auth]
        C[Auth Guard] -->|protect| D[Protected Pages]
        E[Auth State Manager] -->|JWT| F[API Calls]
        G[Session Watcher] -->|auto-refresh| E
    end

    subgraph "Backend — Vercel Serverless"
        H[Auth Middleware] -->|verify JWT| I[API Routes]
        I -->|scoped query| J[(Supabase DB)]
    end

    subgraph "Supabase Auth Service"
        B -->|JWT token| E
        B -->|session storage| K[localStorage]
    end

    F -->|Authorization: Bearer| H
```

## So sánh trước/sau Auth

| Khía cạnh | Trước (hiện tại) | Sau (có Auth) |
|---|---|---|
| Frontend → API | Direct fetch, no headers | `Authorization: Bearer <JWT>` |
| API → DB | `SUPABASE_SERVICE_KEY` (bypass RLS) | Verify JWT → extract `user_id` |
| CORS | `*` (mọi origin) | Restrict: `https://your-app.vercel.app` |
| Data scope | All data | Filtered by `user_id` (multi-user) |
| Route access | Mọi route public | Auth Guard → redirect Login |

## Nguyên tắc thiết kế

### 1. Library-First (Software Architecture Skill)

> *"Don't build custom auth when Supabase exists"*

- Dùng Supabase Auth built-in — **0 custom auth code**
- JWT management hoàn toàn tự động
- Không tự viết token refresh, session management
- Chỉ viết: auth guard, login UI, API middleware

### 2. Defense-in-Depth (Backend Security Skill)

```
Layer 1: Auth Guard (Frontend)    — chặn ở UI
Layer 2: JWT Verify (API)         — chặn ở backend
Layer 3: RLS Policy (Database)    — chặn ở data layer
```

Mỗi layer hoạt động **độc lập** — nếu 1 layer bị bypass, layers sau vẫn bảo vệ.

### 3. Separation of Concerns (Clean Architecture)

```
┌─────────────────────────────────────────────┐
│  Page Layer     → Login logic, auth events  │
│  View Layer     → Login form DOM            │
│  Lib Layer      → authState, authGuard      │
│  Fetcher Layer  → Không thay đổi            │
│  API Layer      → Auth middleware            │
│  DB Layer       → RLS policies              │
└─────────────────────────────────────────────┘
```

## Integration Points

### Auth State trong App Lifecycle

```mermaid
stateDiagram-v2
    [*] --> CheckSession: App load
    CheckSession --> Login: No session
    CheckSession --> Dashboard: Valid session
    Login --> CheckSession: signIn success
    Dashboard --> Login: signOut
    Dashboard --> Dashboard: Token refresh (auto)
    Login --> Login: Error (invalid credentials)
```

### Tích hợp với modules hiện có

| Module | Ảnh hưởng |
|---|---|
| **Dashboard** | Không — data tự filter qua API |
| **Analytics** | Không — data scoped tự động |
| **Notification** | Ít — `push_subscriptions` gắn `user_id` |
| **Settings** | Trung bình — tách user prefs vs global |
| **Export/Import** | Ít — scope dữ liệu export theo user |

## ADR-008: Supabase Auth cho Authentication

- **Ngày**: 03/03/2026
- **Trạng thái**: 📋 Proposed
- **Lý do**: Đã dùng `@supabase/supabase-js`, auth built-in, 0 dependency mới, 50k MAU free, JWT auto-managed, RLS native
- **Alternatives**: Firebase Auth (thêm SDK ~100KB), Auth0 (overkill, 7.5k MAU free), Clerk (cần React), Lucia (nhiều code tự viết)
- **Trade-off**: Lock-in Supabase ecosystem (acceptable — đã commit từ ADR-002)
