# Security Rules

## Input Validation

```js
// ✅ Validate tất cả input ở server-side (API routes)
function validateRenewal(body) {
    const errors = [];
    
    if (!body.name || typeof body.name !== 'string' || body.name.length > 200) {
        errors.push('Name is required (max 200 chars)');
    }
    if (!['domain', 'hosting', 'ssl', 'email', 'other'].includes(body.type)) {
        errors.push('Invalid service type');
    }
    if (!body.expiry_date || isNaN(Date.parse(body.expiry_date))) {
        errors.push('Valid expiry date is required');
    }
    if (body.cost !== undefined && (typeof body.cost !== 'number' || body.cost < 0)) {
        errors.push('Cost must be >= 0');
    }
    
    return errors;
}

// Sử dụng trong API route
const errors = validateRenewal(req.body);
if (errors.length > 0) {
    return res.status(400).json({ data: null, error: errors.join(', ') });
}
```

## XSS Prevention

```js
// ✅ Escape HTML khi render user input
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ✅ Dùng textContent thay vì innerHTML cho user data
element.textContent = userData;

// ❌ KHÔNG innerHTML với user data
element.innerHTML = `<p>${userInput}</p>`;

// ✅ Nếu phải dùng innerHTML, escape trước
element.innerHTML = `<p>${escapeHTML(userInput)}</p>`;
```

## Environment Variables

| Variable | Scope | Ghi chú |
|----------|-------|---------|
| `VITE_SUPABASE_URL` | Frontend | Public, có thể expose |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Public, RLS bảo vệ |
| `VITE_VAPID_PUBLIC_KEY` | Frontend | Public key |
| `SUPABASE_SERVICE_KEY` | Backend only | ⚠️ KHÔNG expose ra frontend |
| `VAPID_PRIVATE_KEY` | Backend only | ⚠️ Secret |
| `TELEGRAM_BOT_TOKEN` | Backend only | ⚠️ Secret |
| `CRON_SECRET` | Backend only | ⚠️ Secret |

## Rules

| Rule | Mô tả |
|------|-------|
| Server validation | Validate MỌI input ở API route, không tin frontend |
| XSS | Dùng `textContent`, escape khi cần `innerHTML` |
| Secrets | KHÔNG expose service key, private key ra frontend |
| VITE_ prefix | Chỉ vars có prefix `VITE_` mới available ở frontend |
| RLS | Supabase Row Level Security cho production |
| CORS | Whitelist domain thay vì `*` cho production |
| HTTPS | Vercel tự động HTTPS |
| CSP | Thêm Content-Security-Policy header nếu cần |

## Checklist trước deploy

- [ ] Không có secret keys trong frontend code
- [ ] Tất cả input được validate server-side
- [ ] User data được escape khi render HTML
- [ ] CORS được cấu hình đúng
- [ ] Supabase RLS enabled cho production
- [ ] Env vars được set trong Vercel dashboard
