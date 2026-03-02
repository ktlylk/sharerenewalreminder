/**
 * Renewal List View — Renders grouped list of renewal cards
 * Props: { onRenew(id), onEdit(id), onDelete(id) }
 */
import { createRenewalCard } from './renewalCardView.js';
import { groupByUrgency } from '../reminder.js';
import { icon, icons } from '../icons.js';

export function createRenewalListView(props) {
    const root = document.createElement('div');
    root.className = 'renewal-list';

    const update = (state) => {
        root.innerHTML = '';
        const { filteredRenewals, loading } = state;

        // Loading state
        if (loading) {
            root.innerHTML = createSkeletonCards(3);
            return;
        }

        // Empty state
        if (!filteredRenewals || filteredRenewals.length === 0) {
            const hasActiveFilter = state.searchQuery || (state.typeFilter && state.typeFilter !== 'all');
            root.appendChild(createEmptyState(hasActiveFilter));
            return;
        }

        // Group by urgency
        const groups = groupByUrgency(filteredRenewals);

        groups.forEach(group => {
            const groupEl = document.createElement('div');
            groupEl.className = 'renewal-group';

            // Group header
            const header = document.createElement('div');
            header.className = 'renewal-group-header';
            header.innerHTML = `
                <span class="group-label" style="color: ${group.color}">${group.label}</span>
                <span class="group-count">${group.items.length}</span>
            `;
            groupEl.appendChild(header);

            // Render cards
            group.items.forEach(renewal => {
                const card = createRenewalCard(renewal, props);
                groupEl.appendChild(card);
            });

            root.appendChild(groupEl);
        });
    };

    return { root, update };
}

function createEmptyState(hasFilter) {
    const el = document.createElement('div');
    el.className = 'empty-state';

    const emptyIcon = document.createElement('div');
    emptyIcon.className = 'empty-icon';
    emptyIcon.appendChild(icon(icons.file, 36));
    el.appendChild(emptyIcon);

    const title = document.createElement('div');
    title.className = 'empty-title';
    title.textContent = hasFilter ? 'Không tìm thấy kết quả' : 'Chưa có mục nào';
    el.appendChild(title);

    const desc = document.createElement('div');
    desc.className = 'empty-description';
    desc.textContent = hasFilter
        ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm'
        : 'Bắt đầu bằng cách thêm domain, hosting, hoặc SSL cần theo dõi';
    el.appendChild(desc);

    return el;
}

function createSkeletonCards(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
        html += `
        <div class="skeleton-card">
            <div class="card-accent skeleton-line" style="width:4px; height:60px"></div>
            <div class="card-icon" style="background: var(--color-border)"></div>
            <div class="card-body" style="flex:1">
                <div class="skeleton-line" style="width:60%; margin-bottom:8px"></div>
                <div class="skeleton-line" style="width:40%; margin-bottom:8px"></div>
                <div class="skeleton-line" style="width:80%"></div>
            </div>
        </div>`;
    }
    return html;
}
