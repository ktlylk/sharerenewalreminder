/**
 * Notification Dropdown — In-app notification center panel
 * Shows list of notifications with read/unread state
 * Props: { onNavigate, onBadgeUpdate }
 */
import { icon, icons } from '../icons.js';
import { fetchNotifications, markAsRead, markAllAsRead, dismissNotification, dismissAllNotifications } from '../fetchers/notificationFetcher.js';

/** Level emoji map */
const LEVEL_EMOJI = {
    overdue: '⚠️',
    '1day': '🔥',
    '3days': '⏰',
    '1week': '📢',
    '2weeks': '📋',
    '1month': '📅',
};

/** Level label map */
const LEVEL_LABEL = {
    overdue: 'Quá hạn',
    '1day': 'Còn 1 ngày',
    '3days': 'Còn 3 ngày',
    '1week': 'Còn 1 tuần',
    '2weeks': 'Còn 2 tuần',
    '1month': 'Còn 1 tháng',
};

/** Service type icons */
const TYPE_ICONS = {
    domain: 'globe',
    hosting: 'server',
    ssl: 'shield',
    email: 'mail',
    storage: 'hardDrive',
    other: 'package',
};

/**
 * Format relative time (e.g. "2h", "3d")
 * @param {string} dateStr - ISO date string
 * @returns {string}
 */
function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'vừa xong';
    if (mins < 60) return `${mins}ph`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d`;
    return `${Math.floor(days / 30)}mo`;
}

/**
 * Create the notification dropdown component
 * @param {Object} props - { onNavigate, onBadgeUpdate }
 * @returns {{ root: HTMLElement, refresh: Function }}
 */
export function createNotificationDropdown(props) {
    const root = document.createElement('div');
    root.className = 'notif-dropdown';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Thông báo');

    // Header
    const header = document.createElement('div');
    header.className = 'notif-dropdown-header';
    header.innerHTML = `
        <span class="notif-dropdown-title">Thông báo</span>
        <div class="notif-header-actions">
            <button class="notif-mark-all-btn" title="Đánh dấu tất cả đã đọc">Đọc hết</button>
            <button class="notif-clear-all-btn" title="Xoá tất cả thông báo">Xoá hết</button>
        </div>
    `;
    root.appendChild(header);

    // List container
    const list = document.createElement('div');
    list.className = 'notif-dropdown-list';
    root.appendChild(list);

    // Mark all button handler
    const markAllBtn = header.querySelector('.notif-mark-all-btn');
    const clearAllBtn = header.querySelector('.notif-clear-all-btn');

    markAllBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            await markAllAsRead();
            list.querySelectorAll('.notif-item.unread').forEach((el) => {
                el.classList.remove('unread');
                const dot = el.querySelector('.notif-item-dot');
                if (dot) dot.remove();
            });
            props.onBadgeUpdate?.(0);
            window.dispatchEvent(new CustomEvent('notifications-changed'));
        } catch (err) {
            console.error('[Notifications] Failed to mark all as read', err);
        }
    });

    clearAllBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            await dismissAllNotifications();
            renderItems([]);
            props.onBadgeUpdate?.(0);
            window.dispatchEvent(new CustomEvent('notifications-changed'));
        } catch (err) {
            console.error('[Notifications] Failed to clear all', err);
        }
    });

    /**
     * Render notification items
     * @param {Array} notifications
     */
    function renderItems(notifications) {
        list.innerHTML = '';

        if (!notifications || notifications.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'notif-empty';
            empty.innerHTML = `
                <span class="notif-empty-icon"></span>
                <p>Không có thông báo</p>
            `;
            list.appendChild(empty);
            requestAnimationFrame(() => {
                const emptyIcon = empty.querySelector('.notif-empty-icon');
                if (emptyIcon) emptyIcon.appendChild(icon(icons.bell, 32));
            });
        markAllBtn.style.display = 'none';
            clearAllBtn.style.display = 'none';
            return;
        }

        markAllBtn.style.display = '';
        clearAllBtn.style.display = '';

        for (const n of notifications) {
            const item = document.createElement('div');
            item.className = `notif-item ${n.is_read ? '' : 'unread'}`;
            item.dataset.id = n.id;
            item.dataset.renewalId = n.renewal_id;

            const emoji = LEVEL_EMOJI[n.level] || '🔔';
            const label = LEVEL_LABEL[n.level] || n.level;
            const typeIconKey = TYPE_ICONS[n.type] || 'package';
            const ago = timeAgo(n.sent_at);

            item.innerHTML = `
                <div class="notif-item-icon"></div>
                <div class="notif-item-content">
                    <div class="notif-item-title">${emoji} ${escapeHtml(n.name)}</div>
                    <div class="notif-item-meta">
                        <span class="notif-item-level">${label}</span>
                        ${n.customer ? `<span class="notif-item-customer">• ${escapeHtml(n.customer)}</span>` : ''}
                        <span class="notif-item-time">• ${ago}</span>
                    </div>
                </div>
                <button class="notif-item-dismiss" title="Bỏ qua">×</button>
                ${!n.is_read ? '<div class="notif-item-dot"></div>' : ''}
            `;

            // Inject type icon
            requestAnimationFrame(() => {
                const iconEl = item.querySelector('.notif-item-icon');
                if (iconEl && icons[typeIconKey]) {
                    iconEl.appendChild(icon(icons[typeIconKey], 18));
                }
            });

            // Dismiss button handler
            item.querySelector('.notif-item-dismiss').addEventListener('click', async (e) => {
                e.stopPropagation();
                try {
                    await dismissNotification(n.id);
                    item.remove();
                    // Update badge
                    const remaining = list.querySelectorAll('.notif-item.unread').length;
                    props.onBadgeUpdate?.(remaining);
                    window.dispatchEvent(new CustomEvent('notifications-changed'));
                    // Show empty if no items left
                    if (list.children.length === 0) renderItems([]);
                } catch (err) {
                    console.error('[Notifications] Failed to dismiss', err);
                }
            });

            // Click handler — navigate + mark read
            item.addEventListener('click', async () => {
                if (n.renewal_id && props.onNavigate) {
                    props.onNavigate(`/renewal/${n.renewal_id}`);
                }
                if (!n.is_read) {
                    item.classList.remove('unread');
                    const dot = item.querySelector('.notif-item-dot');
                    if (dot) dot.remove();
                    n.is_read = true;
                    try {
                        await markAsRead(n.id);
                        // Decrement badge
                        const remaining = list.querySelectorAll('.notif-item.unread').length;
                        props.onBadgeUpdate?.(remaining);
                        window.dispatchEvent(new CustomEvent('notifications-changed'));
                    } catch (err) {
                        console.error('[Notifications] Failed to mark as read', err);
                    }
                }
                // Close dropdown
                root.classList.remove('open');
            });

            list.appendChild(item);
        }
    }

    /**
     * Refresh: fetch latest notifications and re-render
     * @returns {Promise<number>} unread count
     */
    async function refresh() {
        try {
            const { notifications, unreadCount } = await fetchNotifications(50);
            renderItems(notifications);
            return unreadCount;
        } catch (err) {
            console.error('[Notifications] Fetch error', err);
            renderItems([]);
            return 0;
        }
    }

    // Initial empty state
    renderItems([]);

    return { root, refresh };
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
