/**
 * Breadcrumb View — Dynamic breadcrumb navigation
 * Generates breadcrumb trail from URL pathname
 * API: createBreadcrumbView() → { root, update(path) }
 */
import { navigate } from '../lib/router.js';

/** Label mapping for known route segments */
const SEGMENT_LABELS = {
    '': 'Dashboard',
    'analytics': 'Analytics',
    'trash': 'Thùng rác',
    'settings': 'Cài đặt',
    'account': 'Tài khoản',
    'renewal': 'Dịch vụ',
    'customer': 'Khách hàng',
    'provider': 'Nhà cung cấp',
    'new': 'Thêm mới',
    'edit': 'Chỉnh sửa',
};

/**
 * Build breadcrumb items from pathname
 * @param {string} pathname - e.g. '/analytics/customer/ABC'
 * @returns {Array<{label: string, path: string|null}>}
 */
function buildBreadcrumbs(pathname) {
    const items = [{ label: 'Dashboard', path: '/' }];

    if (pathname === '/' || pathname === '') {
        return items;
    }

    const segments = pathname.split('/').filter(Boolean);
    let currentPath = '';

    for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        currentPath += '/' + seg;
        const isLast = i === segments.length - 1;

        // Check if this is a known label
        if (SEGMENT_LABELS[seg]) {
            items.push({
                label: SEGMENT_LABELS[seg],
                path: isLast ? null : currentPath,
            });
        } else {
            // Dynamic param — check if UUID-like (show placeholder, will be updated by page)
            const decoded = decodeURIComponent(seg);
            const isUUID = /^[0-9a-f]{8}-/.test(decoded);
            items.push({
                label: isUUID ? 'Đang tải...' : decoded,
                path: isLast ? null : currentPath,
            });
        }
    }

    return items;
}

export function createBreadcrumbView() {
    const root = document.createElement('nav');
    root.className = 'breadcrumb';
    root.setAttribute('aria-label', 'Breadcrumb');

    const update = (pathname) => {
        root.innerHTML = '';
        const items = buildBreadcrumbs(pathname);

        items.forEach((item, index) => {
            // Separator (except before first item)
            if (index > 0) {
                const sep = document.createElement('span');
                sep.className = 'breadcrumb-separator';
                sep.textContent = '›';
                sep.setAttribute('aria-hidden', 'true');
                root.appendChild(sep);
            }

            if (item.path !== null) {
                // Clickable link
                const link = document.createElement('a');
                link.className = 'breadcrumb-item';
                link.href = item.path;
                link.textContent = item.label;
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    navigate(item.path);
                });
                root.appendChild(link);
            } else {
                // Current page (last item, no link)
                const span = document.createElement('span');
                span.className = 'breadcrumb-item breadcrumb-current';
                span.textContent = item.label;
                span.setAttribute('aria-current', 'page');
                root.appendChild(span);
            }
        });
    };

    // Listen for dynamic title updates from detail pages
    window.addEventListener('breadcrumb:title', (e) => {
        const currentEl = root.querySelector('.breadcrumb-current');
        if (currentEl && e.detail?.title) {
            currentEl.textContent = e.detail.title;
        }
    });

    return { root, update };
}
