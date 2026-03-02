/**
 * Dashboard View — Stat cards + search/filter + renewal list
 * Props: { onAddClick, onSearch, onFilterType, onFilterStatus, onSort, onRenew, onEdit, onDelete, onThemeToggle }
 */
import { icon, icons } from '../icons.js';
import { formatVND, formatVNDCompact } from '../lib/formatCurrency.js';
import { createRenewalListView } from './renewalListView.js';
import { getTheme } from '../lib/theme.js';
import { getReminderLevel } from '../reminder.js';

const SERVICE_TYPES = [
    { value: 'all', label: 'Tất cả' },
    { value: 'domain', label: 'Domain' },
    { value: 'hosting', label: 'Hosting' },
    { value: 'ssl', label: 'SSL' },
    { value: 'email', label: 'Email' },
    { value: 'other', label: 'Khác' },
];

const SORT_OPTIONS = [
    { value: 'expiry_asc', label: 'Gấp nhất' },
    { value: 'created_desc', label: 'Mới nhất' },
    { value: 'name_asc', label: 'Tên A-Z' },
    { value: 'cost_desc', label: 'Chi phí cao nhất' },
];

export function createDashboardView(props) {
    const root = document.createElement('div');
    root.className = 'page-enter';
    root.style.padding = '20px';
    root.style.maxWidth = '960px';
    root.style.margin = '0 auto';

    // === HEADER ===
    const header = document.createElement('div');
    header.className = 'page-header';
    header.innerHTML = `
        <div>
            <h1 class="page-title">Dashboard</h1>
            <p style="color: var(--color-text-muted); font-size: 14px; margin-top: 4px">Quản lý gia hạn</p>
        </div>
        <div class="flex items-center gap-2">
            <sl-button id="btn-theme" variant="default" size="small" circle>
                <span id="theme-icon-slot"></span>
            </sl-button>
            <sl-button id="btn-add" variant="primary" size="medium">
                <span class="flex items-center gap-2">
                    <span id="add-icon-slot"></span>
                    Thêm mới
                </span>
            </sl-button>
        </div>
    `;
    root.appendChild(header);

    // === STAT CARDS ===
    const statCardsEl = document.createElement('div');
    statCardsEl.className = 'stat-cards';
    statCardsEl.id = 'stat-cards';
    root.appendChild(statCardsEl);

    // === SEARCH BAR ===
    const searchBar = document.createElement('div');
    searchBar.className = 'search-bar';
    searchBar.innerHTML = `
        <sl-input id="search-input" placeholder="Tìm kiếm theo tên, khách hàng..." size="medium" clearable>
            <span slot="prefix" id="search-icon-slot"></span>
        </sl-input>
        <sl-select id="sort-select" value="expiry_asc" size="medium" style="min-width:160px">
            ${SORT_OPTIONS.map(o => `<sl-option value="${o.value}">${o.label}</sl-option>`).join('')}
        </sl-select>
    `;
    root.appendChild(searchBar);

    // === FILTER CHIPS ===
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
    root.appendChild(filterChips);

    // === RENEWAL LIST (sub-view) ===
    const listView = createRenewalListView({
        onRenew: props.onRenew,
        onEdit: props.onEdit,
        onDelete: props.onDelete,
    });
    root.appendChild(listView.root);

    // === Event Listeners ===
    // Theme toggle
    const themeBtn = header.querySelector('#btn-theme');
    themeBtn.addEventListener('click', () => props.onThemeToggle());

    // Add button
    header.querySelector('#btn-add').addEventListener('click', () => props.onAddClick());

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

    // === Append icons after DOM is in place ===
    requestAnimationFrame(() => {
        const addIconSlot = root.querySelector('#add-icon-slot');
        if (addIconSlot) addIconSlot.appendChild(icon(icons.plus, 18));

        const searchIconSlot = root.querySelector('#search-icon-slot');
        if (searchIconSlot) searchIconSlot.appendChild(icon(icons.search, 18));

        updateThemeIcon();
    });

    function updateThemeIcon() {
        const themeIconSlot = root.querySelector('#theme-icon-slot');
        if (themeIconSlot) {
            themeIconSlot.replaceChildren(icon(getTheme() === 'dark' ? icons.sun : icons.moon, 18));
        }
    }

    // === UPDATE ===
    const update = (state) => {
        // Update stat cards
        renderStatCards(statCardsEl, state);

        // Update filter chips active state
        filterChips.querySelectorAll('.filter-chip').forEach(chip => {
            const type = chip.getAttribute('data-type');
            chip.classList.toggle('active', type === (state.typeFilter || 'all'));
        });

        // Update theme icon
        updateThemeIcon();

        // Update list
        listView.update(state);
    };

    return { root, update };
}

function renderStatCards(container, state) {
    const { renewals = [], loading } = state;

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
        { label: 'Tổng quản lý', value: renewals.length, accentColor: 'var(--color-primary)' },
        { label: 'Quá hạn', value: overdueCount, accentColor: 'var(--color-overdue)' },
        { label: 'Sắp hết hạn', value: expiringCount, accentColor: 'var(--color-warning)' },
        { label: 'Chi phí tháng', value: formatVNDCompact(monthlyCost), accentColor: 'var(--color-notice)' },
    ];

    container.innerHTML = stats.map(s => `
        <div class="stat-card" style="--stat-accent: ${s.accentColor}">
            <div class="stat-label">${s.label}</div>
            <div class="stat-value" style="color: ${s.accentColor}">${s.value}</div>
        </div>
    `).join('');
}
