# AUTH_API_SECURITY — API Middleware & CORS

> Skill refs: `backend-security-coder` (API Security, JWT, CORS), `api-design-principles` (auth strategy)

## Hiện trạng bảo mật API

```mermaid
graph LR
    subgraph "Hiện tại — KHÔNG AN TOÀN"
        A["Bất kỳ client nào"] -->|CORS: *\nKhông auth| B["API Routes"]
        B -->|SERVICE_KEY| C[(DB)]
    end

    style A fill:#ff6b6b
    style B fill:#ff6b6b
```

| Vấn đề | Mức độ | Mô tả |
|---|---|---|
| Không xác thực | 🔴 Critical | API cho phép CRUD không cần credentials |
| CORS `*` | 🔴 Critical | Bất kỳ website nào gọi được API |
| Service Key bypass | 🟡 Medium | RLS bị vô hiệu hóa hoàn toàn |
| Không rate limit | 🟡 Medium | Có thể bị spam/DDoS |
| Error leak info | 🟢 Low | Error messages có thể tiết lộ cấu trúc DB |

## API Authentication Middleware

### JWT Verify Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant MW as Auth Middleware
    participant SB as Supabase Auth
    participant H as Route Handler

    C->>MW: Request + Authorization: Bearer <JWT>
    MW->>MW: Extract token from header
    alt No token
        MW-->>C: 401 Unauthorized
    end
    MW->>SB: supabase.auth.getUser(token)
    alt Invalid/Expired
        MW-->>C: 401 Unauthorized
    end
    SB-->>MW: User object (id, email, metadata)
    MW->>H: req.user = { id, email }
    H->>H: Process with user context
    H-->>C: 200 OK + data
```

### Middleware Implementation Pattern

```js
// api/_middleware/auth.js — Auth middleware tái sử dụng
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

/**
 * Verify JWT từ Authorization header
 * @returns {object|null} user object hoặc null nếu invalid
 */
export async function verifyAuth(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return null;

    const token = authHeader.replace('Bearer ', '');

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return null;

    return { id: user.id, email: user.email };
}

/**
 * Auth guard — reject nếu không có valid token
 */
export function requireAuth(handler) {
    return async (req, res) => {
        const user = await verifyAuth(req);
        if (!user) {
            return res.status(401).json({
                data: null,
                error: 'Unauthorized — vui lòng đăng nhập'
            });
        }
        req.user = user;
        return handler(req, res);
    };
}
```

### Áp dụng cho API routes

```js
// api/renewals.js — Trước
export default async function handler(req, res) { ... }

// api/renewals.js — Sau
import { requireAuth } from './_middleware/auth.js';

async function handler(req, res) {
    const userId = req.user.id; // ← từ middleware
    // ... query với user_id filter
}

export default requireAuth(handler);
```

### Ngoại lệ (không cần auth)

| Route | Lý do |
|---|---|
| `api/cron/check-renewals` | Gọi bởi Vercel Cron (dùng `CRON_SECRET` verify) |

---

## CORS Configuration

### Hiện tại (KHÔNG AN TOÀN)

```js
res.setHeader('Access-Control-Allow-Origin', '*');
```

### Sau khi thêm Auth

```js
// api/_middleware/cors.js

const ALLOWED_ORIGINS = [
    'https://your-app.vercel.app',      // production
    'http://localhost:5173',             // dev (Vite)
    'http://localhost:4173',             // preview
];

export function setCorsHeaders(req, res) {
    const origin = req.headers.origin;

    if (ALLOWED_ORIGINS.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Max-Age', '86400'); // cache preflight 24h
}
```

## Security Headers

> Ref: `backend-security-coder` — HTTP Security Headers

```js
// Thêm vào mọi response
res.setHeader('X-Content-Type-Options', 'nosniff');
res.setHeader('X-Frame-Options', 'DENY');
res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
```

## Rate Limiting (Tương lai)

| Config | Giá trị đề xuất |
|---|---|
| Login attempts | 5 lần / 15 phút / IP |
| API requests | 100 requests / phút / user |
| Register | 3 accounts / giờ / IP |

> **Note**: Vercel Free Tier không hỗ trợ rate limiting native. Có thể dùng Supabase Edge Functions hoặc Upstash Redis nếu cần.

## Error Response Security

> Ref: `backend-security-coder` — Không expose thông tin nhạy cảm

```js
// ❌ KHÔNG — leak database structure
return res.status(500).json({ error: err.message });

// ✅ ĐÚNG — generic error, log chi tiết phía server
console.error('[api/renewals]', err);
return res.status(500).json({
    data: null,
    error: 'Đã xảy ra lỗi, vui lòng thử lại'
});
```
