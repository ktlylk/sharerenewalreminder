/**
 * Nav View — Bottom navigation bar (mobile) / Sidebar (desktop)
 * Props: { onNavigate(path), onLogout() }
 */
import { icon, icons } from '../icons.js';

const NAV_ITEMS = [
    { path: '/', label: 'Dashboard', iconDef: icons.home },
    { path: '/analytics', label: 'Analytics', iconDef: icons.chart },
    { path: '/trash', label: 'Thùng rác', iconDef: icons.trash },
    { path: '/settings', label: 'Cài đặt', iconDef: icons.settings },
    { path: '/account', label: 'Tài khoản', iconDef: icons.user, desktopOnly: true },
];

export function createNavView(props) {
    const root = document.createElement('nav');
    root.className = 'bottom-nav';
    root.setAttribute('aria-label', 'Main navigation');

    // Logo for desktop sidebar
    const logo = document.createElement('div');
    logo.className = 'hidden lg:flex items-center gap-3 px-2 mb-6';
    logo.innerHTML = `
        <img src="/icons/icon-192.png" alt="RR" class="w-9 h-9 rounded-xl" />
        <span class="font-bold text-base" style="color: var(--color-text)">Renewal<br>Reminder</span>
    `;
    root.appendChild(logo);

    // Nav items
    NAV_ITEMS.forEach(item => {
        const btn = document.createElement('a');
        btn.className = 'nav-item' + (item.desktopOnly ? ' nav-item-desktop-only' : '');
        btn.href = item.path;
        btn.setAttribute('data-route', item.path);
        btn.setAttribute('aria-label', item.label);

        const iconWrapper = document.createElement('span');
        iconWrapper.className = 'nav-icon-wrapper';
        iconWrapper.appendChild(icon(item.iconDef, 22));

        // Badge for Dashboard
        if (item.path === '/') {
            const badge = document.createElement('span');
            badge.className = 'nav-badge';
            badge.id = 'nav-alert-badge';
            badge.style.display = 'none';
            iconWrapper.appendChild(badge);
        }

        const label = document.createElement('span');
        label.textContent = item.label;

        btn.appendChild(iconWrapper);
        btn.appendChild(label);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            props.onNavigate(item.path);
        });

        root.appendChild(btn);
    });

    // User section (desktop sidebar only)
    const userSection = document.createElement('div');
    userSection.className = 'nav-user';
    userSection.style.display = 'none'; // hidden on mobile by default
    userSection.innerHTML = `
        <span class="nav-user-email" id="nav-user-email"></span>
        <button class="nav-logout-btn" id="nav-logout-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Đăng xuất
        </button>
    `;
    root.appendChild(userSection);

    // Logout handler
    userSection.querySelector('#nav-logout-btn')?.addEventListener('click', () => {
        if (props.onLogout) props.onLogout();
    });

    const update = (state) => {
        const currentRoute = state?.currentRoute || '/';
        root.querySelectorAll('.nav-item').forEach(el => {
            const route = el.getAttribute('data-route');
            // Match exact or prefix for sub-routes
            const isActive = currentRoute === route ||
                (route === '/' && (currentRoute === '/' || currentRoute === ''));
            el.classList.toggle('active', isActive);
        });

        // Update alert badge
        const badge = root.querySelector('#nav-alert-badge');
        if (badge && state?.alertCount !== undefined) {
            if (state.alertCount > 0) {
                badge.textContent = state.alertCount > 99 ? '99+' : state.alertCount;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }

        // Update user section
        if (state?.user) {
            const emailEl = userSection.querySelector('#nav-user-email');
            if (emailEl) emailEl.textContent = state.user.email || '';
            userSection.style.display = '';
        } else {
            userSection.style.display = 'none';
        }
    };

    return { root, update };
}

