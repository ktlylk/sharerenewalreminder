# AUTH_FRONTEND — UI Components & Auth State

> Skill refs: `frontend-security-coder` (Token storage, Session management, PWA Security),
> `software-architecture` (Separation of Concerns, Page/View/State)

## Auth State Management

### Auth State Object

```js
// src/lib/authState.js
// State immutable theo convention dự án (spread operator)

let authState = {
    user: null,       // { id, email, user_metadata }
    session: null,    // { access_token, refresh_token, expires_at }
    loading: true,    // true khi đang check session ban đầu
    error: null       // error message nếu login fail
};
```

### Auth Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Loading: App khởi động
    Loading --> LoggedOut: Không có session
    Loading --> LoggedIn: Session hợp lệ
    LoggedOut --> Loading: signIn()
    Loading --> LoggedIn: Auth success
    Loading --> LoggedOut: Auth failed
    LoggedIn --> LoggedOut: signOut()
    LoggedIn --> LoggedIn: Token auto-refresh
    LoggedIn --> LoggedOut: Session expired
```

### Supabase Auth Integration

```js
// src/lib/authState.js

import { supabase } from '../api.js';

const listeners = new Set();

export function onAuthChange(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

function notifyListeners() {
    listeners.forEach(fn => fn(authState));
}

// Khởi tạo auth listener
export function initAuth() {
    supabase.auth.onAuthStateChange((event, session) => {
        authState = {
            ...authState,
            user: session?.user ?? null,
            session: session,
            loading: false,
            error: null
        };
        notifyListeners();
    });
}

// Actions
export const signIn = async (email, password) => {
    authState = { ...authState, loading: true, error: null };
    notifyListeners();

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        authState = { ...authState, loading: false, error: error.message };
        notifyListeners();
    }
    // onAuthStateChange sẽ tự update state khi success
};

export const signOut = async () => {
    await supabase.auth.signOut();
    // onAuthStateChange sẽ tự update state
};

export const getUser = () => authState.user;
export const isAuthenticated = () => !!authState.session;
```

---

## Auth Guard (Route Protection)

```js
// src/lib/authGuard.js

import { isAuthenticated } from './authState.js';
import { navigate } from './router.js';

const PUBLIC_ROUTES = ['#/login', '#/register', '#/forgot-password'];

/**
 * Kiểm tra auth trước khi render page
 * Gọi trong router trước khi mount page
 */
export function checkAuth(currentRoute) {
    const isPublic = PUBLIC_ROUTES.includes(currentRoute);

    if (!isAuthenticated() && !isPublic) {
        navigate('#/login');
        return false; // chặn render
    }

    if (isAuthenticated() && isPublic) {
        navigate('#/');
        return false; // redirect về dashboard
    }

    return true; // cho phép render
}
```

### Tích hợp vào Router

```js
// src/app.js — thêm auth check
import { checkAuth } from './lib/authGuard.js';
import { createLoginPage } from './pages/loginPage.js';

// Thêm public routes
addRoute('#/login', () => createLoginPage());

// Wrap initRouter với auth check
// Router gọi checkAuth() trước mỗi route change
```

---

## Login Page (Page/View Pattern)

### loginPage.js (Logic)

```js
// src/pages/loginPage.js
// Responsibilities: validate input, call signIn, handle errors

export function createLoginPage() {
    const main = document.getElementById('main-content');

    const view = createLoginView({
        onSubmit: async ({ email, password }) => {
            const error = await signIn(email, password);
            if (error) {
                view.update({ error });
            }
            // Success → onAuthStateChange → authGuard redirect
        }
    });

    main.innerHTML = '';
    main.appendChild(view.root);
}
```

### loginView.js (DOM)

```js
// src/views/loginView.js
// Responsibilities: render form, capture input, display errors

export function createLoginView({ onSubmit }) {
    const root = document.createElement('div');
    root.className = 'login-container';

    root.innerHTML = `
        <div class="login-card">
            <div class="login-header">
                <h1>🔔 Renewal Reminder</h1>
                <p>Đăng nhập để quản lý gia hạn</p>
            </div>
            <form id="login-form">
                <sl-input name="email" type="email" label="Email"
                    placeholder="admin@example.com" required></sl-input>
                <sl-input name="password" type="password" label="Mật khẩu"
                    placeholder="••••••••" required password-toggle></sl-input>
                <div id="login-error" class="login-error" hidden></div>
                <sl-button type="submit" variant="primary" size="large"
                    class="login-btn">Đăng nhập</sl-button>
            </form>
        </div>
    `;

    // Event binding
    const form = root.querySelector('#login-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = form.querySelector('[name="email"]').value;
        const password = form.querySelector('[name="password"]').value;
        await onSubmit({ email, password });
    });

    function update({ error }) {
        const errorEl = root.querySelector('#login-error');
        if (error) {
            errorEl.textContent = error;
            errorEl.hidden = false;
        } else {
            errorEl.hidden = true;
        }
    }

    return { root, update };
}
```

---

## Token Storage Security

> Ref: `frontend-security-coder` — Secure JWT storage

| Storage | Ưu điểm | Nhược điểm | Dùng? |
|---|---|---|---|
| `localStorage` | Persist qua refresh, simple API | XSS có thể đọc | ✅ Supabase mặc định |
| `sessionStorage` | Tự xóa khi đóng tab | Không persist, không chia sẻ tab | ❌ |
| `HttpOnly Cookie` | XSS không đọc được | Cần backend set cookie, CSRF risk | ❌ Overkill |
| `Memory` | An toàn nhất | Mất khi refresh page | ❌ UX kém |

**Quyết định**: Dùng `localStorage` (Supabase default). Lý do:

1. Supabase client tự quản lý storage
2. App đã dùng `localStorage` cho theme, dashboard state
3. Rủi ro XSS thấp — app Vanilla JS, không nhận user-generated HTML content
4. Trade-off chấp nhận được cho tool nội bộ

### Mitigation XSS

- Toàn bộ DOM manipulation dùng `textContent` (không `innerHTML` cho user data)
- CSP header restrict script sources
- Không eval() hoặc dynamic script injection

---

## Multi-tab Session Sync

> Ref: `frontend-security-coder` — Cross-tab session management

```js
// Supabase Auth tự xử lý cross-tab sync qua StorageEvent
// Khi signOut() ở tab 1 → tab 2 tự nhận SIGNED_OUT event
// Không cần code thêm
```

---

## PWA + Auth Considerations

> Ref: `frontend-security-coder` — Progressive Web App Security

| Vấn đề | Giải pháp |
|---|---|
| iOS Safari xóa localStorage sau 7 ngày idle | Chấp nhận re-login — tool sử dụng thường xuyên |
| Offline mode + expired token | Cache data trong SW, sync khi online |
| SW push subscription + user_id | Gắn user_id khi subscribe, filter khi gửi push |
| Login screen khi offline | Hiển thị offline message thay vì form |

## Nav Integration

```js
// src/views/navView.js — thêm user info

// Desktop sidebar: thêm phần user ở bottom
// <div class="nav-user">
//     <span class="user-email">admin@example.com</span>
//     <sl-button size="small" onclick="signOut()">Đăng xuất</sl-button>
// </div>

// Mobile: thêm avatar icon + dropdown logout
```
