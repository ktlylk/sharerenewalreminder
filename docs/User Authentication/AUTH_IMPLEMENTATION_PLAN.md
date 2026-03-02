# AUTH_IMPLEMENTATION_PLAN — Kế hoạch triển khai

> Cập nhật: **03/03/2026** | Trạng thái: 📋 Planned

## Tổng quan

| Kịch bản | Effort | Khi nào? |
|---|---|---|
| **A: Single-User** ⭐ | ~4-6 giờ | Trước deploy production |
| **B: Multi-User** | +6-8 giờ | Khi cần chia sẻ cho team |

## Thứ tự ưu tiên trong roadmap

```
Phase 5 (hoàn tất) → Phase 6 (Notifications) → Phase Auth → Phase 7 (Deploy)
                                                     ↑
                                           Thêm auth ở đây
```

> Auth không block bất kỳ phase nào đang develop. Triển khai sau khi code ổn định, trước khi deploy.

---

## Phase Auth-A: Single-User Protection

### Checklist

- [ ] **A.1** Enable Supabase Auth (Dashboard → Authentication → Settings)
- [ ] **A.2** Tạo admin account (email + password)
- [ ] **A.3** Tạo `src/lib/authState.js` — session management
- [ ] **A.4** Tạo `src/lib/authGuard.js` — route protection
- [ ] **A.5** Tạo `src/pages/loginPage.js` — login logic
- [ ] **A.6** Tạo `src/views/loginView.js` — login form UI
- [ ] **A.7** Style login page — CSS (responsive, dark/light theme)
- [ ] **A.8** Update `src/app.js` — thêm `#/login` route + auth guard
- [ ] **A.9** Update `src/views/navView.js` — user info + logout button
- [ ] **A.10** Tạo `api/_middleware/auth.js` — JWT verify middleware
- [ ] **A.11** Update `api/renewals.js` — wrap với `requireAuth()`
- [ ] **A.12** Update `api/analytics.js` — wrap với `requireAuth()`
- [ ] **A.13** Update `api/settings.js` — wrap với `requireAuth()`
- [ ] **A.14** Update CORS — restrict origins
- [ ] **A.15** Test: login → dashboard → CRUD → logout → redirect
- [ ] **A.16** Test: access API without token → 401
- [ ] **A.17** Update documentation

### File changes summary (Kịch bản A)

| File | Action | Mô tả |
|---|---|---|
| `src/lib/authState.js` | 🆕 NEW | Auth session management |
| `src/lib/authGuard.js` | 🆕 NEW | Route protection |
| `src/pages/loginPage.js` | 🆕 NEW | Login page logic |
| `src/views/loginView.js` | 🆕 NEW | Login form DOM |
| `src/app.js` | ✏️ MODIFY | Thêm login route, auth guard |
| `src/views/navView.js` | ✏️ MODIFY | User info + logout |
| `src/styles.css` | ✏️ MODIFY | Login page styles |
| `api/_middleware/auth.js` | 🆕 NEW | JWT verify middleware |
| `api/renewals.js` | ✏️ MODIFY | Wrap requireAuth() |
| `api/analytics.js` | ✏️ MODIFY | Wrap requireAuth() |
| `api/settings.js` | ✏️ MODIFY | Wrap requireAuth() |

**Tổng: 5 files mới + 6 files sửa = 11 files**

---

## Phase Auth-B: Multi-User (Add-on)

### Checklist

- [ ] **B.1** Migration SQL: thêm `user_id` vào `renewals`
- [ ] **B.2** Backfill: gán `user_id` cho data hiện có
- [ ] **B.3** Migration SQL: thêm `user_id` vào `push_subscriptions`
- [ ] **B.4** Enable RLS trên tất cả tables
- [ ] **B.5** Tạo RLS policies (SELECT/INSERT/UPDATE/DELETE)
- [ ] **B.6** Tạo `src/pages/registerPage.js`
- [ ] **B.7** Tạo `src/views/registerView.js`
- [ ] **B.8** Update API routes: inject `user_id` vào INSERT
- [ ] **B.9** Update API routes: filter `user_id` vào SELECT
- [ ] **B.10** Tách settings: global vs user_preferences
- [ ] **B.11** Update push subscription: gắn `user_id`
- [ ] **B.12** Test: 2 users với data riêng biệt
- [ ] **B.13** Test: user A không thấy data user B
- [ ] **B.14** Update `supabase/schema.sql`

### Additional file changes (Kịch bản B)

| File | Action | Mô tả |
|---|---|---|
| `src/pages/registerPage.js` | 🆕 NEW | Register logic |
| `src/views/registerView.js` | 🆕 NEW | Register form DOM |
| `supabase/schema.sql` | ✏️ MODIFY | Thêm user_id columns |
| `supabase/migration_auth.sql` | 🆕 NEW | Migration script |
| `supabase/rls_policies.sql` | 🆕 NEW | RLS policies |
| `api/renewals.js` | ✏️ MODIFY | user_id injection |
| `api/analytics.js` | ✏️ MODIFY | user_id scoping |
| `api/push/subscribe.js` | ✏️ MODIFY | user_id binding |

---

## Verification Plan

### Automated Tests

```bash
# API tests — chạy với curl
# 1. Test without token → expect 401
curl -s http://localhost:3000/api/renewals
# Expected: { "error": "Unauthorized" }

# 2. Test with valid token → expect 200
curl -s -H "Authorization: Bearer <valid-jwt>" http://localhost:3000/api/renewals
# Expected: { "data": [...], "error": null }

# 3. Test with expired token → expect 401
curl -s -H "Authorization: Bearer <expired-jwt>" http://localhost:3000/api/renewals
# Expected: { "error": "Unauthorized" }
```

### Manual Tests (Browser)

| # | Test Case | Expected |
|---|---|---|
| 1 | Mở app khi chưa login | Redirect → `#/login` |
| 2 | Login với email/password đúng | Redirect → `#/` (Dashboard) |
| 3 | Login với password sai | Hiển thị error message |
| 4 | Truy cập `#/analytics` khi đã login | Render bình thường |
| 5 | Nhấn Logout | Clear session → redirect `#/login` |
| 6 | Refresh page khi đã login | Vẫn ở Dashboard (session persist) |
| 7 | Mở 2 tab, logout tab 1 | Tab 2 cũng redirect login |
| 8 | PWA install + login | Session persist qua restart |
| 9 | Offline mode + valid cache | Hiển thị cached data |
| 10 | CORS test từ origin khác | Request bị reject |

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Quên wrap API route với auth | 🔴 Data leak | Checklist review trước deploy |
| iOS localStorage 7-day purge | 🟡 Re-login | Acceptable cho tool thường dùng |
| Token expired giữa chừng CRUD | 🟢 Low | Supabase auto-refresh token |
| Migration sai user_id | 🔴 Data loss | Backup DB trước migration |
| CORS config sai | 🟡 Block requests | Test cả dev + production URLs |
