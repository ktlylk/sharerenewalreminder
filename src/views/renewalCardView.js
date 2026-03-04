import { getAccessToken } from '../lib/authState.js';

/**
 * Renewal Card View — Individual renewal item card
 * Props: { onRenew(id), onEdit(id), onDelete(id) }
 */
import { icon, typeIcons } from '../icons.js';
import { icons } from '../icons.js';
import { formatDate, formatCountdown } from '../lib/formatDate.js';
import { formatVND } from '../lib/formatCurrency.js';
import { navigate } from '../lib/router.js';
import { showToast } from '../lib/toast.js';

/**
 * Create a single renewal card element
 * @param {Object} renewal - Renewal data with computed reminder level
 * @param {Object} props - Event handlers
 * @returns {HTMLElement}
 */
export function createRenewalCard(renewal, props) {
    const { reminder } = renewal;
    const card = document.createElement('div');
    card.className = 'renewal-card';
    card.setAttribute('data-id', renewal.id);

    // Accent bar
    const accent = document.createElement('div');
    accent.className = 'card-accent';
    accent.style.background = reminder.color;

    // Type icon
    const cardIcon = document.createElement('div');
    cardIcon.className = 'card-icon';
    const typeIcon = typeIcons[renewal.type] || typeIcons.other;
    cardIcon.appendChild(icon(typeIcon, 20));

    // Card body
    const body = document.createElement('div');
    body.className = 'card-body';

    // Title row
    const titleRow = document.createElement('div');
    titleRow.className = 'flex items-center gap-2';
    const title = document.createElement('span');
    title.className = 'card-title';
    title.textContent = renewal.name;
    titleRow.appendChild(title);

    // "Đã gia hạn" badge if renewed before
    if (renewal.renew_count > 0) {
        const renewedBadge = document.createElement('span');
        renewedBadge.innerHTML = `<sl-badge variant="primary" pill style="font-size: 11px">
            <span class="flex items-center gap-1"><span class="renewed-icon"></span>Đã gia hạn${renewal.renew_count > 1 ? ' ×' + renewal.renew_count : ''}</span>
        </sl-badge>`;
        renewedBadge.querySelector('.renewed-icon')?.appendChild(icon(icons.check, 12));
        titleRow.appendChild(renewedBadge);
    }

    body.appendChild(titleRow);

    // Subtitle (customer + provider)
    if (renewal.customer || renewal.provider) {
        const subtitle = document.createElement('div');
        subtitle.className = 'card-subtitle';
        const parts = [];
        if (renewal.customer) parts.push(renewal.customer);
        if (renewal.provider) parts.push(renewal.provider);
        subtitle.textContent = parts.join(' • ');
        body.appendChild(subtitle);
    }

    // Registration email
    if (renewal.registration_email) {
        const regEmail = document.createElement('div');
        regEmail.className = 'card-subtitle';
        regEmail.style.cssText = 'display: flex; align-items: center; gap: 4px; font-size: 12px; opacity: 0.7';
        regEmail.appendChild(icon(icons.mail, 12));
        const emailText = document.createElement('span');
        emailText.textContent = renewal.registration_email;
        regEmail.appendChild(emailText);
        body.appendChild(regEmail);
    }

    // Meta row
    const meta = document.createElement('div');
    meta.className = 'card-meta';

    // Badge
    const badgeHtml = `<sl-badge variant="${reminder.badgeVariant}" pill>${reminder.label}</sl-badge>`;
    const badgeWrapper = document.createElement('span');
    badgeWrapper.innerHTML = badgeHtml;
    meta.appendChild(badgeWrapper);

    // Countdown
    const countdown = document.createElement('span');
    countdown.className = 'card-meta-item';
    countdown.appendChild(icon(icons.clock, 14));
    const countdownText = document.createElement('span');
    countdownText.textContent = formatCountdown(reminder.days);
    countdown.appendChild(countdownText);
    meta.appendChild(countdown);

    // Expiry date (ngày cần gia hạn)
    const expiry = document.createElement('span');
    expiry.className = 'card-meta-item';
    expiry.appendChild(icon(icons.calendar, 14));
    const expiryText = document.createElement('span');
    expiryText.textContent = `Hạn: ${formatDate(renewal.expiry_date)}`;
    expiry.appendChild(expiryText);
    meta.appendChild(expiry);

    // Cost
    if (renewal.cost > 0) {
        const cost = document.createElement('span');
        cost.className = 'card-meta-item';
        cost.appendChild(icon(icons.dollar, 14));
        const costText = document.createElement('span');
        costText.textContent = formatVND(renewal.cost);
        cost.appendChild(costText);
        meta.appendChild(cost);
    }

    // Purchase date + Age (ngày mua + số tuổi)
    const ageDate = renewal.purchase_date || renewal.created_at;
    if (ageDate) {
        const ageEl = document.createElement('span');
        ageEl.className = 'card-meta-item';
        ageEl.appendChild(icon(icons.history, 14));
        const ageText = document.createElement('span');
        const age = formatAge(ageDate);
        ageText.textContent = renewal.purchase_date
            ? `Mua: ${formatDate(renewal.purchase_date)} (${age})`
            : age;
        ageEl.appendChild(ageText);
        meta.appendChild(ageEl);
    }

    // Updated date (always show)
    if (renewal.updated_at) {
        const updatedEl = document.createElement('span');
        updatedEl.className = 'card-meta-item';
        updatedEl.appendChild(icon(icons.edit, 14));
        const updatedText = document.createElement('span');
        updatedText.textContent = `Sửa: ${formatDate(renewal.updated_at)}`;
        updatedEl.appendChild(updatedText);
        meta.appendChild(updatedEl);
    }

    body.appendChild(meta);

    // Actions
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const isArchived = renewal.archived_at != null;

    if (isArchived) {
        // Archived card: show Unarchive + Delete only
        const unarchiveBtn = document.createElement('sl-tooltip');
        unarchiveBtn.setAttribute('content', 'Khôi phục');
        unarchiveBtn.innerHTML = `<sl-button size="small" variant="success" outline id="btn-unarchive-${renewal.id}"><span class="unarchive-icon"></span></sl-button>`;
        unarchiveBtn.querySelector('.unarchive-icon')?.appendChild(icon(icons.refresh, 16));
        unarchiveBtn.querySelector('sl-button').addEventListener('click', (e) => { e.stopPropagation(); props.onUnarchive?.(renewal.id); });
        actions.appendChild(unarchiveBtn);

        const delBtn = document.createElement('sl-tooltip');
        delBtn.setAttribute('content', 'Xóa');
        delBtn.innerHTML = `<sl-button size="small" variant="danger" outline id="btn-delete-${renewal.id}"><span class="delete-icon"></span></sl-button>`;
        delBtn.querySelector('.delete-icon')?.appendChild(icon(icons.trash, 16));
        delBtn.querySelector('sl-button').addEventListener('click', (e) => { e.stopPropagation(); props.onDelete(renewal.id); });
        actions.appendChild(delBtn);
    } else {
        // Test notification button (only show when enabled in settings)
        if (props.showTestNotify) {
            const notifyBtn = document.createElement('sl-tooltip');
            notifyBtn.setAttribute('content', 'Gửi thông báo test');
            notifyBtn.innerHTML = `<sl-button size="small" variant="warning" outline id="btn-notify-${renewal.id}">
            <span class="notify-icon"></span>
        </sl-button>`;
            notifyBtn.querySelector('.notify-icon')?.appendChild(icon(icons.bellRing, 16));
            notifyBtn.querySelector('sl-button').addEventListener('click', async (e) => {
                e.stopPropagation();
                const btn = notifyBtn.querySelector('sl-button');
                btn.loading = true;
                try {
                    const res = await fetch('/api/notify/test', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${getAccessToken()}`,
                        },
                        body: JSON.stringify({
                            renewal: {
                                id: renewal.id,
                                name: renewal.name,
                                type: renewal.type,
                                customer: renewal.customer,
                                provider: renewal.provider,
                                expiry_date: renewal.expiry_date,
                                cost: renewal.cost,
                            },
                        }),
                    });
                    const json = await res.json();
                    if (json.error) {
                        showToast(`❌ ${json.error}`, 'danger');
                    } else {
                        const { push, telegram, errors } = json.data;
                        const parts = [];
                        if (push > 0) parts.push(`Push: ${push}`);
                        if (telegram > 0) parts.push('Telegram: ✓');
                        if (parts.length > 0) {
                            showToast(`🔔 Đã gửi thông báo — ${parts.join(', ')}`, 'success');
                        } else {
                            const errMsg = errors?.length > 0 ? errors.join('; ') : 'Không có kênh nào được cấu hình';
                            showToast(`⚠️ ${errMsg}`, 'warning');
                        }
                    }
                } catch (err) {
                    showToast(`❌ Lỗi: ${err.message}`, 'danger');
                } finally {
                    btn.loading = false;
                }
            });
            actions.appendChild(notifyBtn);
        }

        // Renew button
        const renewBtn = document.createElement('sl-tooltip');
        renewBtn.setAttribute('content', 'Gia hạn');
        renewBtn.innerHTML = `<sl-button size="small" variant="success" outline id="btn-renew-${renewal.id}">
        <span class="flex items-center gap-1"><span class="renew-icon"></span></span>
    </sl-button>`;
        renewBtn.querySelector('.renew-icon')?.appendChild(icon(icons.refresh, 16));
        renewBtn.querySelector('sl-button').addEventListener('click', (e) => {
            e.stopPropagation();
            props.onRenew(renewal.id);
        });
        actions.appendChild(renewBtn);

        // Edit button
        const editBtn = document.createElement('sl-tooltip');
        editBtn.setAttribute('content', 'Sửa');
        editBtn.innerHTML = `<sl-button size="small" variant="default" outline id="btn-edit-${renewal.id}">
        <span class="edit-icon"></span>
    </sl-button>`;
        editBtn.querySelector('.edit-icon')?.appendChild(icon(icons.edit, 16));
        editBtn.querySelector('sl-button').addEventListener('click', (e) => {
            e.stopPropagation();
            props.onEdit(renewal.id);
        });
        actions.appendChild(editBtn);

        // Delete button
        const deleteBtn = document.createElement('sl-tooltip');
        deleteBtn.setAttribute('content', 'Xóa');
        deleteBtn.innerHTML = `<sl-button size="small" variant="danger" outline id="btn-delete-${renewal.id}">
        <span class="delete-icon"></span>
    </sl-button>`;
        deleteBtn.querySelector('.delete-icon')?.appendChild(icon(icons.trash, 16));
        deleteBtn.querySelector('sl-button').addEventListener('click', (e) => {
            e.stopPropagation();
            props.onDelete(renewal.id);
        });
        actions.appendChild(deleteBtn);

        // Archive button
        const archiveBtn = document.createElement('sl-tooltip');
        archiveBtn.setAttribute('content', 'Lưu trữ');
        archiveBtn.innerHTML = `<sl-button size="small" variant="neutral" outline id="btn-archive-${renewal.id}"><span class="archive-icon"></span></sl-button>`;
        archiveBtn.querySelector('.archive-icon')?.appendChild(icon(icons.package, 16));
        archiveBtn.querySelector('sl-button').addEventListener('click', (e) => { e.stopPropagation(); props.onArchive?.(renewal.id); });
        actions.appendChild(archiveBtn);
    } // end else (active card)

    card.appendChild(accent);
    card.appendChild(cardIcon);
    card.appendChild(body);
    card.appendChild(actions);

    // Click card body → navigate to detail
    card.addEventListener('click', () => {
        navigate(`/renewal/${renewal.id}`);
    });

    return card;
}

/**
 * Format the age of a renewal from its created_at date
 * @param {string} createdAt
 * @returns {string} e.g. "2 năm", "6 tháng", "15 ngày"
 */
function formatAge(createdAt) {
    const created = new Date(createdAt);
    const now = new Date();
    const diffMs = now - created;
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (days < 1) return 'Mới tạo';
    if (days < 30) return `${days} ngày`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} tháng`;
    const years = Math.floor(months / 12);
    const remainMonths = months % 12;
    if (remainMonths === 0) return `${years} năm`;
    return `${years} năm ${remainMonths} tháng`;
}
