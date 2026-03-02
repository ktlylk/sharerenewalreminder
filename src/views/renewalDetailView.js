/**
 * Renewal Detail View — Full detail view for a single renewal
 * Shows: summary card, action buttons, history section
 * Props: { onRenew(id), onEdit(id), onDelete(id), onBack(), onViewHistory(id) }
 */
import { icon, icons, typeIcons } from '../icons.js';
import { formatDate, formatCountdown } from '../lib/formatDate.js';
import { formatVND } from '../lib/formatCurrency.js';
import { getReminderLevel } from '../reminder.js';

export function createRenewalDetailView(props) {
    const root = document.createElement('div');
    root.className = 'page-enter';
    root.style.padding = '20px';
    root.style.maxWidth = '1200px';
    root.style.margin = '0 auto';

    // Back button (same style as analytics detail)
    const backBtn = document.createElement('button');
    backBtn.className = 'detail-back-btn';
    backBtn.innerHTML = '← Quay lại Dashboard';
    backBtn.addEventListener('click', () => props.onBack());
    root.appendChild(backBtn);

    // Header with title + actions
    const header = document.createElement('div');
    header.className = 'page-header';
    header.innerHTML = `
        <div class="flex items-center gap-3">
            <div>
                <h1 class="page-title" id="detail-title" style="font-size: 20px">Chi tiết</h1>
                <p id="detail-subtitle" style="color: var(--color-text-muted); font-size: 13px; margin-top: 2px"></p>
            </div>
        </div>
        <div class="flex items-center gap-2" id="header-actions"></div>
    `;
    root.appendChild(header);

    // Detail card container
    const detailCard = document.createElement('div');
    detailCard.className = 'detail-card';
    detailCard.id = 'detail-card';
    root.appendChild(detailCard);

    // History section
    const historySection = document.createElement('div');
    historySection.id = 'history-section';
    historySection.style.marginTop = '24px';
    root.appendChild(historySection);

    const update = (state) => {
        const { renewal, history = [], loading } = state;

        if (loading) {
            detailCard.innerHTML = `
                <div class="loading-state">
                    <sl-spinner style="font-size: 2rem; --track-color: var(--color-border); --indicator-color: var(--color-primary)"></sl-spinner>
                </div>
            `;
            historySection.innerHTML = '';
            return;
        }

        if (!renewal) {
            detailCard.innerHTML = `
                <div class="empty-state" style="padding: 48px 24px">
                    <div class="empty-title">Không tìm thấy mục này</div>
                    <div class="empty-description">Mục này có thể đã bị xóa hoặc không tồn tại.</div>
                </div>
            `;
            historySection.innerHTML = '';
            return;
        }

        const reminder = getReminderLevel(renewal.expiry_date);

        // Title & subtitle
        root.querySelector('#detail-title').textContent = renewal.name;
        root.querySelector('#detail-subtitle').textContent = [renewal.customer, renewal.provider].filter(Boolean).join(' • ');

        // Header actions
        const headerActions = root.querySelector('#header-actions');
        headerActions.innerHTML = '';

        const renewBtn = createActionButton('Gia hạn', 'success', icons.refresh, () => props.onRenew(renewal.id));
        const editBtn = createActionButton('Sửa', 'default', icons.edit, () => props.onEdit(renewal.id));
        const deleteBtn = createActionButton('Xóa', 'danger', icons.trash, () => props.onDelete(renewal.id));
        headerActions.appendChild(renewBtn);
        headerActions.appendChild(editBtn);
        headerActions.appendChild(deleteBtn);

        // Detail card
        detailCard.innerHTML = '';

        // Status badge row
        const statusRow = document.createElement('div');
        statusRow.className = 'detail-status-row';
        statusRow.innerHTML = `
            <sl-badge variant="${reminder.badgeVariant}" pill style="font-size: 14px; padding: 4px 14px">${reminder.label}</sl-badge>
            <span class="detail-countdown" style="color: ${reminder.color}; font-weight: 600; font-size: 15px">${formatCountdown(reminder.days)}</span>
        `;
        if (renewal.renew_count > 0) {
            const renewedBadge = document.createElement('span');
            renewedBadge.innerHTML = `<sl-badge variant="primary" pill style="font-size: 12px">
                <span class="flex items-center gap-1"><span class="renewed-icon-detail"></span>Đã gia hạn${renewal.renew_count > 1 ? ' ×' + renewal.renew_count : ''}</span>
            </sl-badge>`;
            renewedBadge.querySelector('.renewed-icon-detail')?.appendChild(icon(icons.check, 12));
            statusRow.appendChild(renewedBadge);
        }
        detailCard.appendChild(statusRow);

        // Info grid
        const infoGrid = document.createElement('div');
        infoGrid.className = 'detail-info-grid';

        const typeIcon = typeIcons[renewal.type] || typeIcons.other;
        const typeLabel = { domain: 'Domain', hosting: 'Hosting', ssl: 'SSL', email: 'Email', storage: 'Lưu trữ', other: 'Khác' }[renewal.type] || renewal.type;

        const fields = [
            { label: 'Loại dịch vụ', value: typeLabel, iconDef: typeIcon },
            { label: 'Ngày hết hạn', value: formatDate(renewal.expiry_date), iconDef: icons.calendar },
            { label: 'Chi phí', value: formatVND(renewal.cost || 0), iconDef: icons.dollar },
            { label: 'Thời hạn', value: `${renewal.renewal_period || 12} tháng`, iconDef: icons.clock },
        ];

        if (renewal.customer) {
            fields.push({ label: 'Khách hàng', value: renewal.customer, iconDef: icons.user });
        }
        if (renewal.provider) {
            fields.push({ label: 'Nhà cung cấp', value: renewal.provider, iconDef: icons.server });
        }
        if (renewal.purchase_date) {
            fields.push({ label: 'Ngày mua', value: formatDate(renewal.purchase_date), iconDef: icons.calendar });
        }

        // Tổng đã chi = cost hiện tại + tổng cost các lần gia hạn
        const historyCost = history.reduce((sum, h) => sum + (h.cost || 0), 0);
        const totalSpent = (renewal.cost || 0) + historyCost;
        fields.push({
            label: 'Tổng đã chi',
            value: formatVND(totalSpent),
            iconDef: icons.dollar,
            highlight: history.length > 0,
        });

        fields.forEach(f => {
            const item = document.createElement('div');
            item.className = 'detail-info-item';
            const labelEl = document.createElement('div');
            labelEl.className = 'detail-info-label';
            labelEl.appendChild(icon(f.iconDef, 14));
            const labelText = document.createElement('span');
            labelText.textContent = f.label;
            labelEl.appendChild(labelText);
            const valueEl = document.createElement('div');
            valueEl.className = 'detail-info-value';
            valueEl.textContent = f.value;
            if (f.highlight) {
                valueEl.style.color = 'var(--color-primary)';
            }
            item.appendChild(labelEl);
            item.appendChild(valueEl);
            infoGrid.appendChild(item);
        });

        detailCard.appendChild(infoGrid);

        // Notes
        if (renewal.notes) {
            const notesSection = document.createElement('div');
            notesSection.className = 'detail-notes';
            notesSection.innerHTML = `
                <div class="detail-info-label" style="margin-bottom: 6px">
                    <span>Ghi chú</span>
                </div>
                <div style="font-size: 14px; color: var(--color-text); white-space: pre-wrap; line-height: 1.6">${escapeHTML(renewal.notes)}</div>
            `;
            detailCard.appendChild(notesSection);
        }

        // History section
        renderHistorySection(historySection, history, renewal);
    };

    return { root, update };
}

function createActionButton(label, variant, iconDef, onClick) {
    const btn = document.createElement('sl-button');
    btn.setAttribute('variant', variant);
    btn.setAttribute('size', 'small');
    btn.setAttribute('outline', '');
    const content = document.createElement('span');
    content.className = 'flex items-center gap-1';
    const iconSlot = document.createElement('span');
    iconSlot.appendChild(icon(iconDef, 16));
    const text = document.createElement('span');
    text.textContent = label;
    text.className = 'hidden sm:inline';
    content.appendChild(iconSlot);
    content.appendChild(text);
    btn.appendChild(content);
    btn.addEventListener('click', onClick);
    return btn;
}

function renderHistorySection(container, history, renewal) {
    container.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';
    header.style.marginBottom = '12px';
    header.innerHTML = `
        <h2 style="font-size: 16px; font-weight: 600">Lịch sử gia hạn</h2>
        <span style="font-size: 13px; color: var(--color-text-muted)">${history.length} lần</span>
    `;
    container.appendChild(header);

    if (history.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.style.cssText = 'padding: 32px 24px; background: var(--color-surface); border-radius: 16px; border: 1px solid var(--color-border)';
        const emptyIcon = document.createElement('div');
        emptyIcon.className = 'empty-icon';
        emptyIcon.style.cssText = 'width: 48px; height: 48px';
        emptyIcon.appendChild(icon(icons.history, 24));
        empty.appendChild(emptyIcon);
        const emptyTitle = document.createElement('div');
        emptyTitle.className = 'empty-title';
        emptyTitle.style.fontSize = '15px';
        emptyTitle.textContent = 'Chưa có lịch sử';
        empty.appendChild(emptyTitle);
        const emptyDesc = document.createElement('div');
        emptyDesc.className = 'empty-description';
        emptyDesc.textContent = 'Lịch sử sẽ xuất hiện sau khi bạn gia hạn mục này.';
        empty.appendChild(emptyDesc);
        container.appendChild(empty);
        return;
    }

    const tableWrapper = document.createElement('div');
    tableWrapper.style.cssText = 'overflow-x: auto; border-radius: 12px; border: 1px solid var(--color-border); background: var(--color-surface)';

    tableWrapper.innerHTML = `
        <table class="history-table">
            <thead>
                <tr>
                    <th>Ngày gia hạn</th>
                    <th>Hạn cũ</th>
                    <th>Hạn mới</th>
                    <th>Chi phí</th>
                    <th>Thời hạn</th>
                    <th>Ghi chú</th>
                </tr>
            </thead>
            <tbody>
                ${history.map(h => `
                    <tr>
                        <td>${formatDate(h.renewed_date)}</td>
                        <td>${formatDate(h.old_expiry)}</td>
                        <td style="font-weight: 600">${formatDate(h.new_expiry)}</td>
                        <td>${formatVND(h.cost)}</td>
                        <td>${h.period_months} tháng</td>
                        <td style="color: var(--color-text-muted); max-width: 200px" class="truncate">${escapeHTML(h.notes || '—')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    container.appendChild(tableWrapper);
}

function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
