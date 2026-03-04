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
        const { filteredRenewals, loading, currentPage = 1, pageSize = 10 } = state;

        // Loading state
        if (loading) {
            root.innerHTML = createSkeletonCards(3);
            return;
        }

        // Empty state
        if (!filteredRenewals || filteredRenewals.length === 0) {
            const hasActiveFilter = state.searchQuery || (state.typeFilter && state.typeFilter !== 'all') || (state.statusFilter && state.statusFilter !== 'all');
            const isArchiveFilter = state.statusFilter === 'archived';
            root.appendChild(createEmptyState(hasActiveFilter, isArchiveFilter));
            return;
        }

        // Determine if we should group by urgency (only for default "expiry_asc" sort)
        const shouldGroup = !state.sortBy || state.sortBy === 'expiry_asc';

        let flatItems;
        if (shouldGroup) {
            // Step 1: Group ALL items by urgency (correct order: overdue → safe)
            const groups = groupByUrgency(filteredRenewals);

            // Step 2: Flatten groups into single ordered array, tagging each item with group info
            flatItems = [];
            groups.forEach(group => {
                group.items.forEach((item, idx) => {
                    flatItems.push({
                        ...item,
                        _groupLabel: group.label,
                        _groupColor: group.color,
                        _groupCount: group.items.length,
                        _isFirstInGroup: idx === 0,
                    });
                });
            });
        } else {
            // No grouping — keep the sort order from dashboardPage
            flatItems = filteredRenewals.map(r => ({ ...r }));
        }

        // Step 3: Paginate the flattened ordered list
        const startIdx = (currentPage - 1) * pageSize;
        const pageItems = flatItems.slice(startIdx, startIdx + pageSize);

        // Step 4: Render with inline group headers (only when group changes AND grouping is active)
        let lastGroupLabel = null;
        pageItems.forEach(item => {
            if (shouldGroup && item._groupLabel !== lastGroupLabel) {
                const header = document.createElement('div');
                header.className = 'renewal-group-header';
                header.innerHTML = `
                    <span class="group-label" style="color: ${item._groupColor}">${item._groupLabel}</span>
                    <span class="group-count">${item._groupCount}</span>
                `;
                root.appendChild(header);
                lastGroupLabel = item._groupLabel;
            }

            // Render card
            const card = createRenewalCard(item, props);
            root.appendChild(card);
        });
    };

    return { root, update };
}

function createEmptyState(hasFilter, isArchiveFilter = false) {
    const el = document.createElement('div');
    el.className = 'empty-state';

    const emptyIcon = document.createElement('div');
    emptyIcon.className = 'empty-icon';
    emptyIcon.appendChild(icon(isArchiveFilter ? icons.package : icons.file, 36));
    el.appendChild(emptyIcon);

    const title = document.createElement('div');
    title.className = 'empty-title';
    title.textContent = isArchiveFilter
        ? 'Chưa có dịch vụ nào được lưu trữ'
        : hasFilter ? 'Không tìm thấy kết quả' : 'Chưa có mục nào';
    el.appendChild(title);

    const desc = document.createElement('div');
    desc.className = 'empty-description';
    desc.textContent = isArchiveFilter
        ? 'Bạn có thể lưu trữ các dịch vụ không muốn gia hạn bằng nút 📦 trên mỗi thẻ'
        : hasFilter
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
