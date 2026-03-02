# GOV_CODING_STANDARDS — Quy chuẩn Code

## Architecture: Page/View/State

Dự án tuân theo kiến trúc **Page/View/State Model** (vanilla-starter):

| Rule | Mô tả |
|------|-------|
| Page owns State | Chỉ Page mới được tạo/cập nhật state |
| View is DOM-only | View chỉ render, không logic |
| State is immutable | `state = { ...state, key: value }` |
| Events via props | Page truyền handler → View qua props |
| Fetcher is separate | API calls riêng trong `src/fetchers/` |

> Chi tiết: `.agent/rules/page-view-state-architecture.md`

## Naming Convention

| Item | Convention | Ví dụ |
|------|-----------|-------|
| Page file | `xxxPage.js` | `dashboardPage.js` |
| Page function | `createXXXPage()` | `createDashboardPage()` |
| View file | `xxxView.js` | `renewalCardView.js` |
| View function | `createXXXView(props)` | `createRenewalCardView(props)` |
| Fetcher file | `xxxFetcher.js` | `renewalsFetcher.js` |
| Utility file | `camelCase.js` | `formatDate.js` |
| API Route | `kebab-case.js` | `check-renewals.js` |
| CSS Variables | `--kebab-case` | `--color-primary` |
| DB Tables | `snake_case` | `renewal_history` |
| Constants | `SCREAMING_SNAKE` | `REMINDER_LEVELS` |

## Code Style

```js
// ✅ ES Modules only
import { x } from './module.js';
export function createXXX() { }

// ✅ Async/Await
const data = await fetchRenewals();

// ✅ Immutable state
state = { ...state, loading: false };

// ✅ Destructuring
const { data, error } = await supabase.from('renewals').select();

// ✅ Arrow for callbacks
items.filter(item => item.isActive);

// ✅ const preferred, let when needed, never var
const MAX = 100;
let count = 0;
```

## Error Handling

```js
// API responses format
{ data: [...], error: null }     // success
{ data: null, error: "msg" }     // error

// Async try/catch
try {
    const { data, error } = await supabase.from('renewals').select();
    if (error) throw error;
    return data;
} catch (err) {
    console.error('[renewals]', err.message);
    return { error: err.message };
}
```

## Anti-patterns

| ❌ Vi phạm | ✅ Cách đúng |
|-----------|------------|
| `document.getElementById()` trong Page | View trả về `root`, Page dùng `root` |
| Handle events trong View | Pass handler qua `props` |
| `state.x = newValue` | `state = { ...state, x: newValue }` |
| Fetch data trong View | Fetch trong Page via Fetcher |
| Export nhiều function từ Page/View | Chỉ export `createXXX()` |
| `require()` / CommonJS | `import/export` ES Modules |
| Inline styles | CSS Variables + classes |

## Comments & Documentation

```js
// English for code comments
/**
 * Calculate reminder level based on expiry date
 * @param {string} expiryDate - ISO date string
 * @returns {'safe'|'1month'|'2weeks'|'1week'|'3days'|'1day'|'overdue'}
 */
function getReminderLevel(expiryDate) { }
```

- **English**: code, variable names, comments, JSDoc
- **Vietnamese**: UI strings, user-facing text

## Git

| Type | Format |
|------|--------|
| Branch | `feature/xxx`, `fix/xxx`, `docs/xxx` |
| Commit | `feat: add dashboard`, `fix: reminder calc` |
