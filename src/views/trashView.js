/**
 * Trash View — UI component for the Trash Bin page
 * Displays trashed renewals with restore/delete actions
 * Props: { onRestore(id), onPermanentDelete(id), onEmptyTrash() }
 */
import { icon, icons, typeIcons } from '../icons.js';
import { formatDate } from '../lib/formatDate.js';

const GRACE_PERIOD_DAYS = 45;

/**
 * Create the trash page view
 * @param {Object} props - Event handlers
 * @returns {{ root: HTMLElement, update: Function }}
 */
export function createTrashView(props) {
    const root = document.createElement('div');
    root.className = 'trash-page';

    // Header
    const header = document.createElement('div');
    header.className = 'trash-header';

    const titleArea = document.createElement('div');
    titleArea.className = 'trash-title-area';
    const titleIcon = document.createElement('span');
    titleIcon.className = 'trash-title-icon';
    titleIcon.appendChild(icon(icons.trash, 24));
    const title = document.createElement('h1');
    title.className = 'trash-title';
    title.textContent = 'Thùng rác';
    titleArea.appendChild(titleIcon);
    titleArea.appendChild(title);
    header.appendChild(titleArea);

    // Empty trash button (hidden when empty)
    const emptyBtn = document.createElement('sl-button');
    emptyBtn.setAttribute('variant', 'danger');
    emptyBtn.setAttribute('size', 'small');
    emptyBtn.setAttribute('outline', '');
    emptyBtn.className = 'trash-empty-btn';
    emptyBtn.style.display = 'none';
    const emptyBtnContent = document.createElement('span');
    emptyBtnContent.className = 'flex items-center gap-1';
    emptyBtnContent.appendChild(icon(icons.trash, 16));
    const emptyBtnText = document.createElement('span');
    emptyBtnText.textContent = 'Dọn sạch';
    emptyBtnContent.appendChild(emptyBtnText);
    emptyBtn.appendChild(emptyBtnContent);
    emptyBtn.addEventListener('click', () => props.onEmptyTrash());
    header.appendChild(emptyBtn);

    root.appendChild(header);

    // Info banner
    const infoBanner = document.createElement('div');
    infoBanner.className = 'trash-info-banner';
    infoBanner.innerHTML = `
        <span class="trash-info-icon"></span>
        <span>Các mục trong thùng rác sẽ tự động bị xóa vĩnh viễn sau <strong>45 ngày</strong>.</span>
    `;
    infoBanner.querySelector('.trash-info-icon').appendChild(icon(icons.info, 16));
    root.appendChild(infoBanner);

    // Item count
    const countEl = document.createElement('div');
    countEl.className = 'trash-count';
    root.appendChild(countEl);

    // Card list container
    const listContainer = document.createElement('div');
    listContainer.className = 'trash-list';
    root.appendChild(listContainer);

    // Loading state
    const loadingEl = document.createElement('div');
    loadingEl.className = 'trash-loading';
    loadingEl.innerHTML = '<sl-spinner style="font-size: 2rem;"></sl-spinner>';

    // Empty state
    const emptyState = document.createElement('div');
    emptyState.className = 'trash-empty-state';
    emptyState.innerHTML = `
        <div class="trash-empty-icon"></div>
        <h3>Thùng rác trống</h3>
        <p>Không có mục nào trong thùng rác.</p>
    `;
    emptyState.querySelector('.trash-empty-icon').appendChild(icon(icons.trash, 48));

    /**
     * Update the view with state
     * @param {{ items: Array, loading: boolean }} state
     */
    const update = (state) => {
        const { items = [], loading = false } = state;

        // Clear list
        listContainer.innerHTML = '';

        if (loading) {
            listContainer.appendChild(loadingEl);
            countEl.textContent = '';
            emptyBtn.style.display = 'none';
            infoBanner.style.display = 'none';
            return;
        }

        infoBanner.style.display = 'flex';

        if (items.length === 0) {
            listContainer.appendChild(emptyState);
            countEl.textContent = '';
            emptyBtn.style.display = 'none';
            return;
        }

        countEl.textContent = `${items.length} mục trong thùng rác`;
        emptyBtn.style.display = '';

        items.forEach(item => {
            const card = createTrashCard(item, props);
            listContainer.appendChild(card);
        });
    };

    return { root, update };
}

/**
 * Create a single trash card element
 * @param {Object} item - Renewal data with deleted_at
 * @param {Object} props - Event handlers
 * @returns {HTMLElement}
 */
function createTrashCard(item, props) {
    const card = document.createElement('div');
    card.className = 'trash-card';
    card.setAttribute('data-id', item.id);

    // Type icon
    const cardIcon = document.createElement('div');
    cardIcon.className = 'trash-card-icon';
    const typeIcon = typeIcons[item.type] || typeIcons.other;
    cardIcon.appendChild(icon(typeIcon, 20));

    // Card body
    const body = document.createElement('div');
    body.className = 'trash-card-body';

    // Title
    const title = document.createElement('div');
    title.className = 'trash-card-title';
    title.textContent = item.name;
    body.appendChild(title);

    // Subtitle (customer + provider)
    if (item.customer || item.provider) {
        const subtitle = document.createElement('div');
        subtitle.className = 'trash-card-subtitle';
        const parts = [];
        if (item.customer) parts.push(item.customer);
        if (item.provider) parts.push(item.provider);
        subtitle.textContent = parts.join(' • ');
        body.appendChild(subtitle);
    }

    // Meta row: deleted time + countdown
    const meta = document.createElement('div');
    meta.className = 'trash-card-meta';

    const deletedAt = new Date(item.deleted_at);
    const now = new Date();
    const daysSinceDeleted = Math.floor((now - deletedAt) / (1000 * 60 * 60 * 24));
    const daysRemaining = Math.max(0, GRACE_PERIOD_DAYS - daysSinceDeleted);

    // "Đã xóa X ngày trước"
    const deletedSpan = document.createElement('span');
    deletedSpan.className = 'trash-meta-item';
    deletedSpan.appendChild(icon(icons.clock, 14));
    const deletedText = document.createElement('span');
    deletedText.textContent = formatDeletedAgo(deletedAt);
    deletedSpan.appendChild(deletedText);
    meta.appendChild(deletedSpan);

    // "Còn Y ngày"
    const countdownSpan = document.createElement('span');
    countdownSpan.className = `trash-countdown ${daysRemaining <= 7 ? 'trash-countdown-urgent' : ''}`;
    countdownSpan.appendChild(icon(icons.alert, 14));
    const countdownText = document.createElement('span');
    countdownText.textContent = daysRemaining === 0
        ? 'Sẽ bị xóa hôm nay'
        : `Còn ${daysRemaining} ngày bị xóa vĩnh viễn`;
    countdownSpan.appendChild(countdownText);
    meta.appendChild(countdownSpan);

    // Expiry date
    const expirySpan = document.createElement('span');
    expirySpan.className = 'trash-meta-item';
    expirySpan.appendChild(icon(icons.calendar, 14));
    const expiryText = document.createElement('span');
    expiryText.textContent = `Hạn: ${formatDate(item.expiry_date)}`;
    expirySpan.appendChild(expiryText);
    meta.appendChild(expirySpan);

    body.appendChild(meta);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'trash-card-actions';

    // Restore button
    const restoreBtn = document.createElement('sl-tooltip');
    restoreBtn.setAttribute('content', 'Khôi phục');
    restoreBtn.innerHTML = `<sl-button size="small" variant="success" outline id="btn-restore-${item.id}">
        <span class="flex items-center gap-1"><span class="restore-icon"></span><span class="restore-text">Khôi phục</span></span>
    </sl-button>`;
    restoreBtn.querySelector('.restore-icon')?.appendChild(icon(icons.refresh, 16));
    restoreBtn.querySelector('sl-button').addEventListener('click', (e) => {
        e.stopPropagation();
        props.onRestore(item.id);
    });
    actions.appendChild(restoreBtn);

    // Permanent delete button
    const deleteBtn = document.createElement('sl-tooltip');
    deleteBtn.setAttribute('content', 'Xóa vĩnh viễn');
    deleteBtn.innerHTML = `<sl-button size="small" variant="danger" outline id="btn-perma-delete-${item.id}">
        <span class="flex items-center gap-1"><span class="delete-icon"></span></span>
    </sl-button>`;
    deleteBtn.querySelector('.delete-icon')?.appendChild(icon(icons.trash, 16));
    deleteBtn.querySelector('sl-button').addEventListener('click', (e) => {
        e.stopPropagation();
        props.onPermanentDelete(item.id);
    });
    actions.appendChild(deleteBtn);

    card.appendChild(cardIcon);
    card.appendChild(body);
    card.appendChild(actions);

    return card;
}

/**
 * Format "Đã xóa X ngày/giờ/phút trước"
 * @param {Date} deletedAt
 * @returns {string}
 */
function formatDeletedAgo(deletedAt) {
    const now = new Date();
    const diffMs = now - deletedAt;
    const minutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Đã xóa vừa xong';
    if (minutes < 60) return `Đã xóa ${minutes} phút trước`;
    if (hours < 24) return `Đã xóa ${hours} giờ trước`;
    if (days === 1) return 'Đã xóa hôm qua';
    return `Đã xóa ${days} ngày trước`;
}
