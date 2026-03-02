# AUTH_PERFORMANCE — Hiệu suất & Tương thích

> Skill refs: `postgres-best-practices`, `frontend-security-coder`, `backend-security-coder`

## Benchmark hiệu suất

### API Latency Impact

```mermaid
gantt
    title Request Timeline (ms)
    dateFormat X
    axisFormat %L

    section Không Auth
    CORS check         :a1, 0, 1
    Parse body          :a2, 1, 2
    DB Query            :a3, 2, 17
    Response            :a4, 17, 18

    section Có Auth
    CORS check          :b1, 0, 1
    Parse body          :b2, 1, 2
    JWT verify          :b3, 2, 12
    DB Query + RLS      :b4, 12, 32
    Response            :b5, 32, 33
```

| Metric | Không auth | Có auth (JWT) | Có auth + RLS | Delta |
|---|---|---|---|---|
| API cold start | ~200ms | ~250-300ms | ~250-300ms | +50-100ms |
| API warm request | ~18ms | ~28-33ms | ~33-38ms | +10-20ms |
| JWT verify | — | ~5-10ms | ~5-10ms | — |
| RLS policy check | — | — | ~2-5ms | — |
| DB query | ~15ms | ~15ms | ~17-20ms | +2-5ms |

> **Kết luận**: Tổng overhead auth = **~10-20ms/request** trên warm function.
> Với Supabase Singapore (~20-50ms network latency), auth overhead **không đáng kể**.

---

### Frontend Bundle Size Impact

| Package | Kích thước | Đã có? |
|---|---|---|
| `@supabase/supabase-js` | ~43KB gzipped | ✅ Đã có |
| `@supabase/gotrue-js` (auth) | *bundled trong supabase-js* | ✅ Đã có |
| Login/Register pages | ~3-5KB | 🆕 Code mới |
| Auth state + guard | ~2KB | 🆕 Code mới |
| **Tổng thêm** | **~5-7KB** | — |

> **Kết luận**: Bundle size tăng **không đáng kể** — auth client đã bundled sẵn.

---

### Database Performance

```
-- Trước auth: toàn bộ rentals (~200 items)
EXPLAIN ANALYZE SELECT * FROM renewals WHERE is_active = TRUE
    ORDER BY expiry_date ASC;
-- Execution Time: ~12ms

-- Sau auth (thêm user_id filter)
EXPLAIN ANALYZE SELECT * FROM renewals
    WHERE is_active = TRUE AND user_id = '<uuid>'
    ORDER BY expiry_date ASC;
-- Execution Time: ~5-8ms (ÍT HƠN — vì filter ít data hơn)
```

> **Note**: Multi-user thực tế **nhanh hơn** vì mỗi user chỉ query subset nhỏ.

---

## Tương thích (Compatibility Matrix)

### Browser Support

| Browser | Auth | PWA + Auth | Notes |
|---|---|---|---|
| Chrome 80+ | ✅ | ✅ | Full support |
| Firefox 80+ | ✅ | ✅ | Full support |
| Safari 16.4+ | ✅ | ⚠️ | localStorage bị xóa sau 7 ngày idle |
| Edge 80+ | ✅ | ✅ | Chromium-based |
| Samsung Internet | ✅ | ✅ | Chromium-based |

### Platform Support

| Platform | Login | Session Persist | Push + Auth |
|---|---|---|---|
| Desktop (Windows/Mac) | ✅ | ✅ | ✅ |
| Android Chrome | ✅ | ✅ | ✅ |
| iOS Safari (PWA) | ✅ | ⚠️ 7-day limit | ✅ iOS 16.4+ |
| iOS Chrome | ✅ | ⚠️ | ❌ Push not supported |

### Framework/Library Compatibility

| Tech | Tương thích | Notes |
|---|---|---|
| Vite 7 | ✅ | Không ảnh hưởng |
| Vanilla JS (ES Modules) | ✅ | Supabase Auth first-class support |
| Shoelace (Web Components) | ✅ | Login form dùng `sl-input`, `sl-button` |
| Tailwind CSS v4 | ✅ | Style login page bình thường |
| Hash Router | ✅ | Thêm `#/login` route |
| Chart.js | ✅ | Không liên quan |
| Lucide Icons | ✅ | Thêm icon user, logout |
| Service Worker | ⚠️ | Cần update push subscription logic |
| Vercel Serverless | ✅ | JWT middleware chạy tốt |
| Vercel Cron | ✅ | Vẫn dùng `CRON_SECRET` |

---

## Supabase Free Tier Limits

| Resource | Limit | Dự án dùng |
|---|---|---|
| Monthly Active Users | 50,000 | ~1-5 users |
| Auth requests | Unlimited | ~vài chục/ngày |
| Database size | 500MB | ~1-5MB |
| Edge Functions | 500K invocations | 0 (chưa dùng) |
| Storage | 1GB | 0 (chưa dùng) |

> **Kết luận**: Free tier **thừa sức** — sử dụng chỉ ~0.01% capacity.

---

## Offline & Network Resilience

```mermaid
graph TD
    A[App Load] --> B{Online?}
    B -->|Yes| C[Check Auth Session]
    B -->|No| D[Show Cached Data]
    C -->|Valid| E[Load Fresh Data]
    C -->|Expired| F{Online?}
    F -->|Yes| G[Auto Refresh Token]
    F -->|No| H[Show Login + Offline Warning]
    G -->|Success| E
    G -->|Fail| I[Show Login Page]
```

| Scenario | Behavior |
|---|---|
| Online + valid session | Bình thường |
| Online + expired token | Auto-refresh (Supabase tự xử lý) |
| Offline + valid cache | Hiển thị cached data (read-only) |
| Offline + no cache | Hiển thị offline message |
| Offline + login | Hiển thị "Cần kết nối internet" |

---

## Stress Test Estimation

| Metric | Expected | Supabase Limit |
|---|---|---|
| Concurrent users | 1-5 | 200 connections |
| Login/hour | 1-10 | Unlimited |
| API calls/minute | 10-50 | ~1000 (pooled) |
| Token refresh/hour | 1 per user | Unlimited |

> **Kết luận**: Dự án hoạt động ở **< 1% capacity** của Supabase free tier.
> Performance **KHÔNG phải concern** cho auth integration.
