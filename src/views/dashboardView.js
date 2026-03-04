/**
 * Dashboard View — Stat cards + search/filter + time filter + renewal list + pagination
 * Props: { onSearch, onFilterType, onFilterStatus, onSort, onTimeFilter, onPageChange, onRenew, onEdit, onDelete, onArchive, onUnarchive }
 */
import { icon, icons } from '../icons.js';
import { formatVND, formatVNDCompact } from '../lib/formatCurrency.js';
import { createRenewalListView } from './renewalListView.js';
import { getReminderLevel } from '../reminder.js';
import { navigate } from '../lib/router.js';

const SERVICE_TYPES = [
    { value: 'all', label: 'Tất cả' },
    { value: 'domain', label: 'Domain' },
    { value: 'hosting', label: 'Hosting' },
    { value: 'ssl', label: 'SSL' },
    { value: 'email', label: 'Email' },
    { value: 'storage', label: 'Storage' },
    { value: 'other', label: 'Khác' },
];

const STATUS_FILTERS = [
    { value: 'all', label: 'Tất cả', color: 'var(--color-primary)' },
    { value: 'overdue', label: 'Quá hạn', color: 'var(--color-overdue)' },
    { value: 'expiring', label: 'Sắp hết hạn', color: 'var(--color-warning)' },
    { value: 'safe', label: 'An toàn', color: 'var(--color-safe)' },
    { value: 'archived', label: 'Lưu trữ', color: 'var(--color-info)' },
];

const SORT_OPTIONS = [
    { value: 'expiry_asc', label: 'Gấp nhất' },
    { value: 'created_desc', label: 'Mới nhất' },
    { value: 'updated_desc', label: 'Cập nhật mới nhất' },
    { value: 'name_asc', label: 'Tên A-Z' },
    { value: 'cost_desc', label: 'Chi phí cao nhất' },
];

export function createDashboardView(props) {
    const root = document.createElement('div');
    root.className = 'page-enter';
    root.style.padding = '20px';
    root.style.maxWidth = '1200px';
    root.style.margin = '0 auto';

    // === HEADER ===
    const header = document.createElement('div');
    header.className = 'page-header';
    header.innerHTML = `
        <div>
            <p style="color: var(--color-text-muted); font-size: 14px; margin-top: 4px">Quản lý gia hạn</p>
        </div>
    `;
    root.appendChild(header);

    // === STAT CARDS ===
    const statCardsEl = document.createElement('div');
    statCardsEl.className = 'stat-cards';
    statCardsEl.id = 'stat-cards';
    root.appendChild(statCardsEl);

    // === FILTERS SECTION ===
    const filtersSection = document.createElement('div');
    filtersSection.className = 'filters-section';
    root.appendChild(filtersSection);

    // === SEARCH BAR ===
    const searchBar = document.createElement('div');
    searchBar.className = 'search-bar';
    searchBar.innerHTML = `
        <sl-input id="search-input" placeholder="Tìm kiếm theo tên, khách hàng..." size="medium" clearable style="flex:1">
            <span slot="prefix" id="search-icon-slot"></span>
        </sl-input>
        <sl-select id="time-filter" value="all" size="medium" style="min-width:160px">
            <sl-option value="all">Tất cả thời gian</sl-option>
            <sl-option value="1_month">1 tháng qua</sl-option>
            <sl-option value="3_months">3 tháng qua</sl-option>
            <sl-option value="6_months">6 tháng qua</sl-option>
            <sl-option value="12_months">12 tháng qua</sl-option>
            <sl-option value="this_year">Năm nay</sl-option>
            <sl-option value="custom">Tuỳ chỉnh</sl-option>
        </sl-select>
        <sl-select id="sort-select" value="expiry_asc" size="medium" style="min-width:160px">
            ${SORT_OPTIONS.map(o => `<sl-option value="${o.value}">${o.label}</sl-option>`).join('')}
        </sl-select>
    `;
    filtersSection.appendChild(searchBar);

    // === FILTER CHIPS (TYPE) ===
    const typeRow = document.createElement('div');
    typeRow.className = 'filter-row';
    const typeLabel = document.createElement('span');
    typeLabel.className = 'filter-label';
    typeLabel.appendChild(icon(icons.package, 16));
    typeLabel.appendChild(document.createTextNode(' Dịch vụ'));
    typeRow.appendChild(typeLabel);

    const filterChips = document.createElement('div');
    filterChips.className = 'filter-chips';
    filterChips.id = 'filter-chips';
    SERVICE_TYPES.forEach(st => {
        const chip = document.createElement('button');
        chip.className = `filter-chip ${st.value === 'all' ? 'active' : ''}`;
        chip.setAttribute('data-type', st.value);
        chip.textContent = st.label;
        chip.addEventListener('click', () => {
            props.onFilterType(st.value);
        });
        filterChips.appendChild(chip);
    });
    typeRow.appendChild(filterChips);
    filtersSection.appendChild(typeRow);

    // === STATUS FILTER CHIPS ===
    const statusRow = document.createElement('div');
    statusRow.className = 'filter-row';
    const statusLabel = document.createElement('span');
    statusLabel.className = 'filter-label';
    statusLabel.appendChild(icon(icons.clock, 16));
    statusLabel.appendChild(document.createTextNode(' Tình trạng'));
    statusRow.appendChild(statusLabel);

    const statusChips = document.createElement('div');
    statusChips.className = 'filter-chips status-chips';
    statusChips.id = 'status-chips';
    STATUS_FILTERS.forEach(sf => {
        const chip = document.createElement('button');
        chip.className = `filter-chip status-chip ${sf.value === 'all' ? 'active' : ''}`;
        chip.setAttribute('data-status', sf.value);
        chip.innerHTML = `<span class="status-dot" style="background:${sf.color}"></span>${sf.label}`;
        chip.addEventListener('click', () => {
            props.onFilterStatus(sf.value);
        });
        statusChips.appendChild(chip);
    });
    statusRow.appendChild(statusChips);
    filtersSection.appendChild(statusRow);

    // === CLEAR FILTERS BUTTON ===
    const clearBtn = document.createElement('button');
    clearBtn.className = 'btn-clear-filters';
    clearBtn.id = 'btn-clear-filters';
    clearBtn.style.display = 'none';
    const clearIcon = icon(icons.x, 14);
    clearBtn.appendChild(clearIcon);
    clearBtn.appendChild(document.createTextNode(' Xóa bộ lọc'));
    clearBtn.addEventListener('click', () => {
        // Reset search input visually
        const si = searchBar.querySelector('#search-input');
        if (si) si.value = '';
        // Reset sort select visually
        const ss = searchBar.querySelector('#sort-select');
        if (ss) ss.value = 'expiry_asc';
        // Reset time filter visually
        const tf = searchBar.querySelector('#time-filter');
        if (tf) tf.value = 'all';
        props.onClearFilters();
    });
    filtersSection.appendChild(clearBtn);

    // === RENEWAL LIST (sub-view) ===
    const listView = createRenewalListView({
        onRenew: props.onRenew,
        onEdit: props.onEdit,
        onDelete: props.onDelete,
        onArchive: props.onArchive,
        onUnarchive: props.onUnarchive,
        get showTestNotify() { return _showTestNotify; },
    });
    let _showTestNotify = false;
    root.appendChild(listView.root);

    // === PAGINATION ===
    const paginationEl = document.createElement('div');
    paginationEl.className = 'pagination';
    paginationEl.id = 'pagination';
    root.appendChild(paginationEl);

    // === Event Listeners ===
    // Search with debounce
    let searchTimeout;
    const searchInput = searchBar.querySelector('#search-input');
    searchInput.addEventListener('sl-input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            props.onSearch(e.target.value);
        }, 300);
    });
    searchInput.addEventListener('sl-clear', () => props.onSearch(''));

    // Sort
    searchBar.querySelector('#sort-select').addEventListener('sl-change', (e) => {
        props.onSort(e.target.value);
    });

    // Time filter
    const customDateRow = document.createElement('div');
    customDateRow.className = 'custom-date-row';
    customDateRow.style.display = 'none';
    customDateRow.innerHTML = `
        <label style="font-size:13px;color:var(--color-text-muted)">Từ</label>
        <input type="date" id="custom-from" class="custom-date-input" />
        <label style="font-size:13px;color:var(--color-text-muted)">Đến</label>
        <input type="date" id="custom-to" class="custom-date-input" />
    `;
    searchBar.after(customDateRow);

    searchBar.querySelector('#time-filter').addEventListener('sl-change', (e) => {
        const val = e.target.value;
        customDateRow.style.display = val === 'custom' ? 'flex' : 'none';
        if (val !== 'custom') {
            props.onTimeFilter(val);
        } else {
            props.onTimeFilter('custom');
        }
    });

    customDateRow.querySelector('#custom-from').addEventListener('change', (e) => {
        const to = customDateRow.querySelector('#custom-to').value;
        props.onTimeFilter('custom');
        props.onCustomDateChange?.(e.target.value, to);
    });
    customDateRow.querySelector('#custom-to').addEventListener('change', (e) => {
        const from = customDateRow.querySelector('#custom-from').value;
        props.onTimeFilter('custom');
        props.onCustomDateChange?.(from, e.target.value);
    });

    // === Append icons after DOM is in place ===
    requestAnimationFrame(() => {
        const searchIconSlot = root.querySelector('#search-icon-slot');
        if (searchIconSlot) searchIconSlot.appendChild(icon(icons.search, 18));
    });



    // === UPDATE ===
    const update = (state) => {
        // Update stat cards
        renderStatCards(statCardsEl, state);

        // Update type filter chips active state
        filterChips.querySelectorAll('.filter-chip').forEach(chip => {
            const type = chip.getAttribute('data-type');
            chip.classList.toggle('active', type === (state.typeFilter || 'all'));
        });

        // Update status filter chips active state
        statusChips.querySelectorAll('.status-chip').forEach(chip => {
            const status = chip.getAttribute('data-status');
            chip.classList.toggle('active', status === (state.statusFilter || 'all'));
        });

        // Show/hide clear button
        const hasActiveFilter = (state.searchQuery) ||
            (state.typeFilter && state.typeFilter !== 'all') ||
            (state.statusFilter && state.statusFilter !== 'all') ||
            (state.sortBy && state.sortBy !== 'expiry_asc') ||
            (state.timeFilter && state.timeFilter !== 'all');
        clearBtn.style.display = hasActiveFilter ? '' : 'none';

        // Update list (pass all items + pagination state — listView handles pagination after grouping)
        _showTestNotify = state.showTestNotify || false;
        listView.update(state);

        // Update pagination
        renderPagination(paginationEl, state, props.onPageChange);
    };

    return { root, update };
}

function renderStatCards(container, state) {
    const { loading } = state;
    // Use filtered list so stats reflect active filters (time, type, status, search)
    const renewals = state.filteredRenewals || state.renewals || [];

    if (loading) {
        container.innerHTML = `
            <div class="stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
            <div class="stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
            <div class="stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
            <div class="stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
        `;
        return;
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const overdueCount = renewals.filter(r => {
        const level = getReminderLevel(r.expiry_date);
        return level.level === 'overdue';
    }).length;

    const expiringCount = renewals.filter(r => {
        const level = getReminderLevel(r.expiry_date);
        return level.days >= 0 && level.days <= 30;
    }).length;

    // Chi phí tháng = SUM(cost / renewal_period), chỉ tính gói còn hạn
    const monthlyCost = renewals
        .filter(r => getReminderLevel(r.expiry_date).level !== 'overdue')
        .reduce((sum, r) => {
            const cost = r.cost || 0;
            const period = r.renewal_period || 12;
            return sum + Math.round(cost / period);
        }, 0);

    const stats = [
        { label: 'Tổng quản lý', value: renewals.length, numericValue: renewals.length, accentColor: 'var(--color-primary)', action: 'filter:all', isCurrency: false },
        { label: 'Quá hạn', value: overdueCount, numericValue: overdueCount, accentColor: 'var(--color-overdue)', action: 'filter:overdue', isCurrency: false },
        { label: 'Sắp hết hạn', value: expiringCount, numericValue: expiringCount, accentColor: 'var(--color-warning)', action: 'filter:expiring', isCurrency: false },
        { label: 'Chi phí tháng', value: formatVNDCompact(monthlyCost), numericValue: monthlyCost, accentColor: 'var(--color-notice)', action: 'navigate:/analytics', isCurrency: true },
    ];

    container.innerHTML = stats.map((s, i) => `
        <div class="stat-card ${s.action ? 'clickable' : ''}" style="--stat-accent: ${s.accentColor}" ${s.action ? `data-action="${s.action}"` : ''}>
            <div class="stat-label">${s.label}</div>
            <div class="stat-value" id="stat-value-${i}" style="color: ${s.accentColor}">0</div>
        </div>
    `).join('');

    // Animate counters
    stats.forEach((s, i) => {
        const el = container.querySelector(`#stat-value-${i}`);
        if (el) {
            animateStatCounter(el, s.numericValue, s.isCurrency);
        }
    });

    // Attach click handlers
    container.querySelectorAll('.stat-card[data-action]').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            const action = card.dataset.action;
            if (action.startsWith('filter:')) {
                const status = action.split(':')[1];
                // Trigger status filter via clicking the corresponding status chip
                const chip = document.querySelector(`.status-chip[data-status="${status}"]`);
                if (chip) chip.click();
            } else if (action.startsWith('navigate:')) {
                const path = action.split(':').slice(1).join(':');
                navigate(path);
            }
        });
    });
}

/**
 * Animate a stat card counter from 0 to target with easeOutCubic
 */
function animateStatCounter(el, target, isCurrency = false) {
    if (target === 0) {
        el.textContent = isCurrency ? '0 ₫' : '0';
        return;
    }
    const duration = 800;
    const startTime = performance.now();

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutCubic(progress);
        const current = Math.round(easedProgress * target);

        el.textContent = isCurrency ? formatVNDCompact(current) : current;

        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            el.textContent = isCurrency ? formatVNDCompact(target) : target;
        }
    }

    requestAnimationFrame(tick);
}

function renderPagination(container, state, onPageChange) {
    const { currentPage, totalPages, totalFiltered, pageSize } = state;

    // Hide pagination when only 1 page
    if (totalPages <= 1) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    container.style.display = '';
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalFiltered);

    container.innerHTML = `
        <span class="pagination-info">Hiển thị ${startItem}-${endItem} / ${totalFiltered} mục</span>
        <div class="pagination-controls">
            <sl-button id="btn-prev" variant="default" size="small" ${currentPage <= 1 ? 'disabled' : ''}>
                ‹ Trước
            </sl-button>
            <span class="pagination-page">Trang ${currentPage} / ${totalPages}</span>
            <sl-button id="btn-next" variant="default" size="small" ${currentPage >= totalPages ? 'disabled' : ''}>
                Sau ›
            </sl-button>
        </div>
    `;

    container.querySelector('#btn-prev')?.addEventListener('click', () => {
        if (currentPage > 1) onPageChange(currentPage - 1);
    });
    container.querySelector('#btn-next')?.addEventListener('click', () => {
        if (currentPage < totalPages) onPageChange(currentPage + 1);
    });
}
