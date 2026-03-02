# GOV_UX_GUIDELINES — Quy chuẩn UI/UX

## UI Stack

| Layer | Công nghệ | Vai trò |
|-------|-----------|---------|
| **Tailwind CSS v4** | Utility-first CSS | Layout, spacing, colors, responsive, dark mode |
| **Lucide Icons** | SVG inline | Icons cho buttons, cards, navigation |
| **Shoelace** | Web Components | Pre-built components (dialog, input, select, badge...) |

## Design Principles

1. **Mobile-first** — thiết kế cho 375px trước, responsive lên
2. **Dual theme (dark default)** — hỗ trợ Light/Dark mode, default dark, toggle qua `src/lib/theme.js`
3. **Scan-friendly** — thông tin quan trọng nhìn thấy ngay
4. **Action-oriented** — CTA rõ ràng, dễ bấm
5. **Status-driven colors** — màu sắc = mức độ urgency (giữ nguyên cả 2 theme)

## Color System (Tailwind)

### Semantic Colors (thay đổi theo theme)

| Token | Light | Dark |
|---|---|---|
| `--color-bg` | `#F8FAFC` | `#0F172A` |
| `--color-surface` | `#FFFFFF` | `#1E293B` |
| `--color-border` | `#E2E8F0` | `#334155` |
| `--color-text` | `#0F172A` | `#F8FAFC` |
| `--color-text-muted` | `#64748B` | `#94A3B8` |
| `--color-primary` | `#6366F1` | `#6366F1` |
| `--color-primary-hover` | `#4F46E5` | `#818CF8` |

### Status Colors (giữ nguyên cả 2 theme)

| Token | Hex | Ý nghĩa |
|-------|-----|---------|
| `--color-overdue` | `#DC2626` | Quá hạn |
| `--color-critical` | `#EF4444` | Còn 1 ngày |
| `--color-high` | `#F97316` | Còn 3 ngày |
| `--color-warning` | `#EAB308` | Còn 1 tuần |
| `--color-notice` | `#3B82F6` | Còn 2 tuần |
| `--color-info` | `#22C55E` | Còn 1 tháng |
| `--color-safe` | `#9CA3AF` | An toàn |

### CSS Implementation

```css
/* src/styles.css */
@import "tailwindcss";

@theme {
    /* Status Colors (theme-independent) */
    --color-overdue: #DC2626;
    --color-critical: #EF4444;
    --color-high: #F97316;
    --color-warning: #EAB308;
    --color-notice: #3B82F6;
    --color-info: #22C55E;
    --color-safe: #9CA3AF;
}

/* Light (default) */
:root {
    --color-bg: #F8FAFC;
    --color-surface: #FFFFFF;
    --color-border: #E2E8F0;
    --color-text: #0F172A;
    --color-text-muted: #64748B;
    --color-primary: #6366F1;
    --color-primary-hover: #4F46E5;
}

/* Dark (.dark class on <html>) */
.dark {
    --color-bg: #0F172A;
    --color-surface: #1E293B;
    --color-border: #334155;
    --color-text: #F8FAFC;
    --color-text-muted: #94A3B8;
    --color-primary: #6366F1;
    --color-primary-hover: #818CF8;
}
```

### Theme Toggle

```js
// src/lib/theme.js
import { initTheme, toggleTheme, getTheme } from './lib/theme.js';

initTheme();  // Đọc localStorage, apply class lên <html>

// Toggle button handler
toggleTheme();  // dark ⟷ light, lưu localStorage, sync Shoelace
```

- Default: **dark** mode
- `localStorage('theme')` persist giữa sessions
- `<html>` class: `dark sl-theme-dark` hoặc `light sl-theme-light`
- Shoelace components tự động đổi theme theo class

Sử dụng semantic colors trong HTML:

```html
<div style="background-color: var(--color-surface); border-color: var(--color-border)"
     class="rounded-lg p-4 border">
    <span class="text-overdue font-bold">Quá hạn</span>
</div>
```

## Lucide Icons

```js
// src/icons.js — helper tạo icon SVG
import { createElement } from 'lucide';

export function icon(name, size = 20) {
    const el = createElement(icons[name]);
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.classList.add('inline-block', 'shrink-0');
    return el;
}
```

Sử dụng trong View:

```js
// Trong view function
import { Globe, Server, Shield, Mail, Bell } from 'lucide';

const typeIcons = {
    domain: Globe,
    hosting: Server,
    ssl: Shield,
    email: Mail,
    other: Bell
};
```

> ⚠️ **KHÔNG dùng emoji/ký tự** làm icon. Luôn dùng Lucide SVG.

## Shoelace Components

```html
<!-- Button -->
<sl-button variant="primary" size="medium">
    Thêm mới
</sl-button>

<!-- Dialog / Modal -->
<sl-dialog label="Gia hạn domain">
    <sl-input label="Chi phí" type="number"></sl-input>
    <sl-button slot="footer" variant="primary">Lưu</sl-button>
</sl-dialog>

<!-- Badge cho status -->
<sl-badge variant="danger">Quá hạn</sl-badge>
<sl-badge variant="warning">Còn 3 ngày</sl-badge>
<sl-badge variant="success">An toàn</sl-badge>

<!-- Select -->
<sl-select label="Loại dịch vụ" value="domain">
    <sl-option value="domain">Domain</sl-option>
    <sl-option value="hosting">Hosting</sl-option>
    <sl-option value="ssl">SSL</sl-option>
</sl-select>

<!-- Input -->
<sl-input label="Tên" placeholder="example.com" required></sl-input>

<!-- Card (custom với Tailwind) -->
<div class="bg-surface rounded-xl p-4 border border-border shadow-lg">
    ...
</div>
```

## Typography

```html
<!-- Google Fonts: Inter -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

| Level | Tailwind Class | Size |
|-------|---------------|------|
| Caption | `text-xs` | 12px |
| Body | `text-sm` | 14px |
| H3 | `text-base font-semibold` | 16px |
| H2 | `text-lg font-bold` | 20px |
| H1 | `text-2xl font-bold` | 24px |

## Responsive Breakpoints

| Breakpoint | Tailwind | Layout |
|-----------|----------|--------|
| Mobile | Default | 1 column, bottom nav |
| Tablet | `md:` (768px) | 2 columns |
| Desktop | `lg:` (1024px) | Sidebar + content |

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <!-- Renewal cards -->
</div>
```

## Card Design

Mỗi renewal card hiển thị:

- **Lucide icon** theo type (Globe, Server, Shield...)
- **Badge** (Shoelace `sl-badge`) màu theo reminder level
- **Tên** + customer (Tailwind typography)
- **Countdown** ("Còn 3 ngày")
- **Chi phí** (VND format)
- **Action buttons** (Shoelace `sl-button`)

## Accessibility

- Touch target ≥ 44px (`min-h-11 min-w-11`)
- Color contrast ≥ 4.5:1
- Focus visible: `outline: 2px solid var(--color-primary)` + `outline-offset: 2px`
- `@media (prefers-reduced-motion: reduce)` — disable all animations
- ARIA labels: Shoelace components có sẵn

## Delete Confirmation Pattern

- Dùng Shoelace `sl-dialog` (KHÔNG dùng `confirm()` của browser)
- Layout: icon thùng rác đỏ + text + nút Hủy/Xóa
- Function `showDeleteConfirm()` trả về `Promise<boolean>`
- Tự cleanup dialog sau khi close

## Form Validation Pattern

- Hiển lỗi qua `helpText` property của Shoelace input
- Set `data-user-invalid` attribute cho visual feedback
- Auto-clear lỗi khi user bắt đầu nhập (`sl-input`/`sl-change` event, `{ once: true }`)
- Focus vào field lỗi đầu tiên

## Responsive Mobile (≤480px)

- **Cards**: `flex-wrap: wrap`, actions xuống dòng riêng với `border-top`
- **Search bar**: `flex-direction: column`, input full-width
- **Meta items**: `gap: 8px`, `font-size: 12px`
- **Page title**: `font-size: 20px` (thay vì 24px)

## Breadcrumb & Navigation

- **Breadcrumb** (`breadcrumbView.js`) hiển thị trong topbar, tự sinh từ URL pathname
- Format: `Dashboard › Dịch vụ › Tên dịch vụ` (separator `›`)
- Item cuối **bold** + không clickable (`.breadcrumb-current`, `aria-current="page"`)
- Items trước clickable, navigate qua `navigate()` từ router
- UUID segments hiển thị "Đang tải..." → update qua `breadcrumb:title` custom event khi data load xong
- **Back button**: dùng class `.detail-back-btn` (text button `← Quay lại [Page]`), KHÔNG dùng `sl-button circle`

## Filter UI Pattern

- **Container (`.filters-section`)**: Bao bọc toàn bộ khối tìm kiếm và lọc, dùng `flex-direction: column` với gap 16px. Background `surface`, viền bo góc 12px.
- **Row (`.filter-row`)**: Từng hàng lọc (ví dụ Dịch vụ, Tình trạng) với `align-items: center` và gap 16px.
- **Label (`.filter-label`)**: Chữ in hoa (uppercase), font nhỏ (`13px`), dùng flex để chứa thêm **Lucide Icon** ngang hàng với nội dung chữ (`gap: 6px`).
- **Chips (`.filter-chip`)**:
  - Dùng **Square-rounded** (`border-radius: 8px`).
  - Active state: Nền xanh nhạt (`var(--color-primary-soft)`), viền và chữ xanh đậm (`var(--color-primary)`).
  - Status chip: có thêm `status-dot` tương ứng cấp độ nguy cấp (đỏ, vàng, xanh).

## State Persistence

- Sort + Filter type + Filter status lưu vào `sessionStorage('rr_dashboard_state')`
- Theme lưu vào `localStorage('theme')`
- Search query KHÔNG persist (reset khi reload)
