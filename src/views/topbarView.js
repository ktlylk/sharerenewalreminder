/**
 * Topbar View — Global top navigation bar
 * Contains breadcrumb, notification bell, dark mode toggle, user menu (mobile), and "Thêm mới" button
 * Props: { onThemeToggle, onAddClick, onLogout, onNavigate }
 */
import { icon, icons } from '../icons.js';
import { getTheme } from '../lib/theme.js';
import { createBreadcrumbView } from './breadcrumbView.js';
import { createNotificationDropdown } from './notificationDropdown.js';

export function createTopbarView(props) {
    const root = document.createElement('header');
    root.className = 'app-topbar';

    // Left: Breadcrumb
    const titleArea = document.createElement('div');
    titleArea.className = 'topbar-title-area';

    const breadcrumb = createBreadcrumbView();
    titleArea.appendChild(breadcrumb.root);
    root.appendChild(titleArea);

    // Right: Actions
    const actions = document.createElement('div');
    actions.className = 'topbar-actions';

    // ─── Notification Bell ───
    const notifWrapper = document.createElement('div');
    notifWrapper.className = 'topbar-notif-wrapper';

    const notifBtn = document.createElement('button');
    notifBtn.className = 'topbar-btn topbar-btn-icon topbar-notif-btn';
    notifBtn.setAttribute('aria-label', 'Thông báo');
    notifBtn.setAttribute('title', 'Thông báo');

    const badge = document.createElement('span');
    badge.className = 'topbar-notif-badge';
    badge.style.display = 'none';
    notifBtn.appendChild(badge);

    notifWrapper.appendChild(notifBtn);

    // Notification dropdown panel
    const notifDropdown = createNotificationDropdown({
        onNavigate: (path) => {
            notifDropdown.root.classList.remove('open');
            props.onNavigate?.(path);
        },
        onBadgeUpdate: (count) => updateBadge(count),
    });
    notifWrapper.appendChild(notifDropdown.root);

    // Toggle dropdown on bell click
    notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = notifDropdown.root.classList.toggle('open');
        if (isOpen) {
            notifDropdown.refresh().then((count) => updateBadge(count));
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!notifWrapper.contains(e.target)) {
            notifDropdown.root.classList.remove('open');
        }
    });

    actions.appendChild(notifWrapper);

    // ─── Theme toggle button ───
    const themeBtn = document.createElement('button');
    themeBtn.className = 'topbar-btn topbar-btn-icon';
    themeBtn.setAttribute('aria-label', 'Toggle theme');
    themeBtn.setAttribute('title', 'Chuyển giao diện');
    themeBtn.addEventListener('click', () => {
        props.onThemeToggle();
        updateThemeIcon();
    });
    actions.appendChild(themeBtn);

    // ─── User menu button (mobile/tablet only) ───
    const userDropdown = document.createElement('sl-dropdown');
    userDropdown.className = 'topbar-user-dropdown';
    userDropdown.setAttribute('placement', 'bottom-end');
    userDropdown.setAttribute('distance', '8');

    const userBtn = document.createElement('button');
    userBtn.className = 'topbar-btn topbar-btn-icon';
    userBtn.setAttribute('slot', 'trigger');
    userBtn.setAttribute('aria-label', 'Tài khoản');
    userBtn.setAttribute('title', 'Tài khoản');
    userDropdown.appendChild(userBtn);

    const userMenu = document.createElement('sl-menu');
    userMenu.innerHTML = `
        <sl-menu-item id="topbar-user-email" disabled>
            <span slot="prefix" class="topbar-menu-icon topbar-menu-icon-email"></span>
            <span class="topbar-user-email-text"></span>
        </sl-menu-item>
        <sl-divider></sl-divider>
        <sl-menu-item id="topbar-menu-account" value="account">
            <span slot="prefix" class="topbar-menu-icon topbar-menu-icon-account"></span>
            Tài khoản
        </sl-menu-item>
        <sl-menu-item id="topbar-menu-logout" value="logout">
            <span slot="prefix" class="topbar-menu-icon topbar-menu-icon-logout"></span>
            Đăng xuất
        </sl-menu-item>
    `;
    userDropdown.appendChild(userMenu);
    actions.appendChild(userDropdown);

    // Handle menu item clicks
    userMenu.addEventListener('sl-select', (e) => {
        const value = e.detail.item.value;
        if (value === 'account' && props.onNavigate) {
            props.onNavigate('/account');
        } else if (value === 'logout' && props.onLogout) {
            props.onLogout();
        }
    });

    // ─── Add new button ───
    const addBtn = document.createElement('button');
    addBtn.className = 'topbar-btn topbar-btn-primary';
    addBtn.setAttribute('aria-label', 'Thêm mới dịch vụ');
    addBtn.innerHTML = `<span class="topbar-btn-text">Thêm mới</span>`;
    addBtn.addEventListener('click', () => props.onAddClick());
    actions.appendChild(addBtn);

    root.appendChild(actions);

    // Inject icons after DOM ready
    requestAnimationFrame(() => {
        updateThemeIcon();
        // Notification bell icon
        notifBtn.insertBefore(icon(icons.bell, 20), notifBtn.firstChild);
        // User button icon
        userBtn.replaceChildren(icon(icons.user, 20));
        // Menu item icons
        const emailIcon = userMenu.querySelector('.topbar-menu-icon-email');
        if (emailIcon) emailIcon.appendChild(icon(icons.mail, 16));
        const accountIcon = userMenu.querySelector('.topbar-menu-icon-account');
        if (accountIcon) accountIcon.appendChild(icon(icons.user, 16));
        const logoutIcon = userMenu.querySelector('.topbar-menu-icon-logout');
        if (logoutIcon) logoutIcon.appendChild(icon(icons.logOut, 16));
        // Add button icon
        const addIconEl = icon(icons.plus, 18);
        addBtn.insertBefore(addIconEl, addBtn.firstChild);
    });

    function updateThemeIcon() {
        const isDark = getTheme() === 'dark';
        themeBtn.replaceChildren(icon(isDark ? icons.sun : icons.moon, 20));
    }

    function updateTitle(path) {
        breadcrumb.update(path);
    }

    function updateUser(user) {
        const emailText = userMenu.querySelector('.topbar-user-email-text');
        if (emailText) {
            emailText.textContent = user?.email || '';
        }
    }

    /** Update the notification badge count */
    function updateBadge(count) {
        if (count > 0) {
            badge.textContent = count > 99 ? '99+' : String(count);
            badge.style.display = '';
        } else {
            badge.style.display = 'none';
        }
    }

    /** Refresh notification data and badge */
    async function refreshNotifications() {
        try {
            const count = await notifDropdown.refresh();
            updateBadge(count);
        } catch {
            // Silently fail
        }
    }

    return { root, updateTitle, updateThemeIcon, updateUser, updateBadge, refreshNotifications };
}
