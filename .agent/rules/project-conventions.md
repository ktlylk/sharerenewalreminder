# Project Conventions & Coding Standards

## Dự án: Renewal Reminder App

- **Stack**: Vite + Vanilla JS + Supabase + Vercel + PWA
- **Architecture**: Page/View/State Model (vanilla-starter)

## File Naming

| Type | Pattern | Folder |
|------|---------|--------|
| Page | `xxxPage.js` | `src/pages/` |
| View | `xxxView.js` | `src/views/` |
| Fetcher | `xxxFetcher.js` | `src/fetchers/` |
| Utility | `camelCase.js` | `src/lib/` |
| API Route | `kebab-case.js` | `api/` |
| CSS | `styles.css` | `src/` |

## Variable Naming

- **camelCase**: functions, variables, props
- **SCREAMING_SNAKE**: constants
- **snake_case**: database columns, API params
- **kebab-case**: CSS classes, file names (non-Page/View)

## Language

- **English**: code, variable names, comments
- **Vietnamese**: UI strings, user-facing text

## ES Modules

```js
// ✅ Always use import/export
import { createDashboardPage } from './pages/dashboardPage.js';
export function createXXX() { }

// ❌ Never use require/module.exports
```

## Immutable State Updates

```js
// ✅ Spread operator
state = { ...state, loading: false, data: newData };

// ❌ Never mutate
state.loading = false;
```

## Error Handling

```js
// API responses
{ data: [...], error: null }     // success
{ data: null, error: "msg" }     // error

// Async functions
try {
    const data = await fetchXXX();
} catch (err) {
    console.error('[context]', err.message);
}
```

## CSS (Tailwind v4)

```html
<!-- ✅ Tailwind utility classes -->
<div class="bg-surface rounded-xl p-4 border border-border">
    <h2 class="text-lg font-bold text-text">Title</h2>
</div>

<!-- ✅ Responsive -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

<!-- ✅ Dark mode -->
<div class="bg-bg dark:bg-surface">

<!-- ❌ No inline styles -->
<div style="color: red;">

<!-- ❌ No custom CSS when Tailwind has it -->
.card { padding: 16px; border-radius: 12px; }
```

## Icons (Lucide SVG)

```js
// ✅ Dùng Lucide SVG icons
import { Globe, Server, Shield } from 'lucide';

// ❌ KHÔNG dùng emoji/ký tự làm icon
// ❌ '🌐' '💻' '✅' '⚠️'
```

## Components (Shoelace)

```html
<!-- ✅ Dùng Shoelace Web Components -->
<sl-button variant="primary">Thêm mới</sl-button>
<sl-dialog label="Gia hạn">...</sl-dialog>
<sl-input label="Tên" required></sl-input>

<!-- ❌ KHÔNG tự build component khi Shoelace đã có -->
```

- **Branch**: `feature/xxx`, `fix/xxx`, `docs/xxx`
- **Commit**: `feat:`, `fix:`, `docs:`, `refactor:`, `style:`
