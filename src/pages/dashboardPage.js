/**
 * Dashboard Page — Logic + State for dashboard
 * Manages: renewals list, search, filter, sort, time filter, CRUD modals
 */
import { createDashboardView } from '../views/dashboardView.js';
import { createRenewalFormView } from '../views/renewalFormView.js';
import { createRenewFormView } from '../views/renewFormView.js';
import { fetchRenewals, createRenewal, updateRenewal, deleteRenewal, fetchRenewalById } from '../fetchers/renewalsFetcher.js';
import { createRenewRecord } from '../fetchers/historyFetcher.js';
import { getReminderLevel } from '../reminder.js';
import { toggleTheme } from '../lib/theme.js';
import { navigate } from '../lib/router.js';
import { daysRemaining } from '../lib/formatDate.js';

export function createDashboardPage() {
    // === STATE ===
    const persisted = loadPersistedState();
    let state = {
        renewals: [],
        filteredRenewals: [],
        searchQuery: '',
        typeFilter: persisted.typeFilter || 'all',
        statusFilter: persisted.statusFilter || 'all',
        sortBy: persisted.sortBy || 'expiry_asc',
        timeFilter: persisted.timeFilter || 'all',
        currentPage: 1,
        pageSize: 10,
        totalPages: 1,
        totalFiltered: 0,
        loading: true,
        // Form modal
        showForm: false,
        isEdit: false,
        editId: null,
        formData: null,
        saving: false,
        // Renew modal
        showRenew: false,
        renewalToRenew: null,
    };

    // === EVENT HANDLERS ===
    const onSearch = (query) => {
        state = { ...state, searchQuery: query };
        applyFilters();
    };

    const onFilterType = (type) => {
        state = { ...state, typeFilter: type, currentPage: 1 };
        applyFilters();
    };

    const onFilterStatus = (status) => {
        state = { ...state, statusFilter: status, currentPage: 1 };
        applyFilters();
    };

    const onSort = (sortBy) => {
        state = { ...state, sortBy, currentPage: 1 };
        applyFilters();
    };

    const onTimeFilter = (timeFilter) => {
        state = { ...state, timeFilter, currentPage: 1 };
        applyFilters();
    };

    const onCustomDateChange = (from, to) => {
        state = { ...state, customFrom: from, customTo: to, currentPage: 1 };
        applyFilters();
    };

    const onClearFilters = () => {
        state = { ...state, searchQuery: '', typeFilter: 'all', statusFilter: 'all', sortBy: 'expiry_asc', timeFilter: 'all', currentPage: 1 };
        applyFilters();
    };

    const onPageChange = (page) => {
        state = { ...state, currentPage: page };
        applyFilters();
    };

    const onAddClick = () => {
        const suggestCustomers = [...new Set(state.renewals.map(r => r.customer).filter(Boolean))].sort();
        const suggestProviders = [...new Set(state.renewals.map(r => r.provider).filter(Boolean))].sort();
        state = { ...state, showForm: true, isEdit: false, editId: null, formData: null };
        formView.update({ ...state, suggestCustomers, suggestProviders });
    };

    const onEdit = async (id) => {
        try {
            const renewal = await fetchRenewalById(id);
            const suggestCustomers = [...new Set(state.renewals.map(r => r.customer).filter(Boolean))].sort();
            const suggestProviders = [...new Set(state.renewals.map(r => r.provider).filter(Boolean))].sort();
            state = { ...state, showForm: true, isEdit: true, editId: id, formData: renewal };
            formView.update({ ...state, suggestCustomers, suggestProviders });
        } catch (err) {
            console.error('Failed to load renewal for edit:', err);
            showToast('Không thể tải dữ liệu', 'danger');
        }
    };

    const onDelete = async (id) => {
        const confirmed = await showDeleteConfirm();
        if (!confirmed) return;
        try {
            await deleteRenewal(id);
            state = {
                ...state,
                renewals: state.renewals.filter(r => r.id !== id),
            };
            applyFilters();
            showToast('Đã xóa thành công', 'success');
        } catch (err) {
            console.error('Delete failed:', err);
            showToast('Xóa thất bại', 'danger');
        }
    };

    const onRenew = async (id) => {
        try {
            const renewal = await fetchRenewalById(id);
            state = { ...state, showRenew: true, renewalToRenew: renewal };
            renewView.update({ renewal, showRenew: true, saving: false });
        } catch (err) {
            console.error('Failed to load renewal for renew:', err);
            showToast('Không thể tải dữ liệu', 'danger');
        }
    };

    const onFormSubmit = async (formData) => {
        state = { ...state, saving: true };
        formView.update(state);
        try {
            if (state.isEdit) {
                const updated = await updateRenewal(state.editId, formData);
                state = {
                    ...state,
                    renewals: state.renewals.map(r => r.id === state.editId ? updated : r),
                    showForm: false,
                    saving: false,
                };
                showToast('Cập nhật thành công', 'success');
            } else {
                const created = await createRenewal(formData);
                state = {
                    ...state,
                    renewals: [...state.renewals, created],
                    showForm: false,
                    saving: false,
                };
                showToast('Thêm mới thành công', 'success');
            }
            applyFilters();
            formView.update(state);
        } catch (err) {
            console.error('Form submit error:', err);
            state = { ...state, saving: false };
            formView.update(state);
            showToast('Lưu thất bại: ' + (err.message || 'Lỗi không xác định'), 'danger');
        }
    };

    const onFormCancel = () => {
        state = { ...state, showForm: false };
        formView.update(state);
    };

    const onRenewSubmit = async (renewData) => {
        const renewal = state.renewalToRenew;
        if (!renewal) return;

        renewView.update({ renewal, showRenew: true, saving: true });
        try {
            await createRenewRecord({
                renewal_id: renewal.id,
                renewed_date: renewData.renewed_date,
                old_expiry: renewal.expiry_date,
                new_expiry: renewData.new_expiry,
                cost: renewData.cost,
                period_months: renewData.period_months,
                notes: renewData.notes,
            });

            // Refresh renewals list
            const renewals = await fetchRenewals();
            state = { ...state, renewals, showRenew: false, renewalToRenew: null };
            applyFilters();
            renewView.update({ showRenew: false, saving: false });
            showToast('Gia hạn thành công!', 'success');
        } catch (err) {
            console.error('Renew failed:', err);
            renewView.update({ renewal, showRenew: true, saving: false });
            showToast('Gia hạn thất bại: ' + (err.message || 'Lỗi'), 'danger');
        }
    };

    const onRenewCancel = () => {
        state = { ...state, showRenew: false };
        renewView.update({ showRenew: false });
    };

    const onThemeToggle = () => {
        toggleTheme();
        dashboardView.update(state);
    };

    // === FILTER/SORT LOGIC ===
    function applyFilters() {
        let items = [...state.renewals];

        // Time filter
        if (state.timeFilter && state.timeFilter !== 'all') {
            const now = new Date();
            let cutoff;
            switch (state.timeFilter) {
                case '1_month':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()); break;
                case '3_months':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()); break;
                case '6_months':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate()); break;
                case 'this_year':
                    cutoff = new Date(now.getFullYear(), 0, 1); break;
                case '12_months':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 12, now.getDate()); break;
                case 'custom':
                    if (state.customFrom) {
                        const from = new Date(state.customFrom);
                        items = items.filter(r => new Date(r.expiry_date) >= from);
                    }
                    if (state.customTo) {
                        const to = new Date(state.customTo);
                        to.setHours(23, 59, 59, 999);
                        items = items.filter(r => new Date(r.expiry_date) <= to);
                    }
                    break;
            }
            if (cutoff && state.timeFilter !== 'custom') {
                items = items.filter(r => new Date(r.expiry_date) >= cutoff);
            }
        }

        // Search filter
        if (state.searchQuery) {
            const q = state.searchQuery.toLowerCase();
            items = items.filter(r =>
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.customer && r.customer.toLowerCase().includes(q)) ||
                (r.provider && r.provider.toLowerCase().includes(q))
            );
        }

        // Type filter
        if (state.typeFilter && state.typeFilter !== 'all') {
            items = items.filter(r => r.type === state.typeFilter);
        }

        // Add reminder level to each item (needed for status filter)
        items = items.map(r => ({
            ...r,
            reminder: getReminderLevel(r.expiry_date),
        }));

        // Status filter
        if (state.statusFilter && state.statusFilter !== 'all') {
            items = items.filter(r => {
                const level = r.reminder.level;
                switch (state.statusFilter) {
                    case 'overdue': return level === 'overdue';
                    case 'expiring': return level !== 'overdue' && level !== 'safe';
                    case 'safe': return level === 'safe';
                    default: return true;
                }
            });
        }

        // Sort
        switch (state.sortBy) {
            case 'expiry_asc':
                items.sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));
                break;
            case 'created_desc':
                items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                break;
            case 'name_asc':
                items.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
                break;
            case 'cost_desc':
                items.sort((a, b) => (b.cost || 0) - (a.cost || 0));
                break;
        }

        // Pagination — calculate from total filtered count
        const totalFiltered = items.length;
        const totalPages = Math.max(1, Math.ceil(totalFiltered / state.pageSize));
        const currentPage = Math.min(state.currentPage, totalPages);

        state = {
            ...state,
            filteredRenewals: items,
            totalFiltered,
            totalPages,
            currentPage,
        };
        persistState(state);
        dashboardView.update(state);
    }

    // === CREATE VIEWS ===
    const dashboardView = createDashboardView({
        onSearch,
        onFilterType,
        onFilterStatus,
        onSort,
        onTimeFilter,
        onCustomDateChange,
        onClearFilters,
        onPageChange,
        onRenew,
        onEdit,
        onDelete,
    });

    const formView = createRenewalFormView({
        onSubmit: onFormSubmit,
        onCancel: onFormCancel,
    });

    const renewView = createRenewFormView({
        onSubmit: onRenewSubmit,
        onCancel: onRenewCancel,
    });

    // Append modal views to dashboard root
    dashboardView.root.appendChild(formView.root);
    dashboardView.root.appendChild(renewView.root);

    // === INITIAL LOAD ===
    fetchRenewals().then(renewals => {
        state = { ...state, renewals, loading: false };
        applyFilters();
    }).catch(err => {
        console.error('Failed to fetch renewals:', err);
        state = { ...state, loading: false };
        applyFilters();
        showToast('Không thể tải dữ liệu từ server', 'danger');
    });

    return { root: dashboardView.root };
}

/**
 * Show a toast notification
 */
function showToast(message, variant = 'primary') {
    const alert = Object.assign(document.createElement('sl-alert'), {
        variant,
        closable: true,
        duration: 3000,
    });
    alert.innerHTML = `<span>${message}</span>`;

    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    container.appendChild(alert);
    // Wait for Shoelace to define the element
    requestAnimationFrame(() => alert.toast?.());
}

/**
 * Show Shoelace delete confirmation dialog
 * @returns {Promise<boolean>}
 */
function showDeleteConfirm() {
    return new Promise((resolve) => {
        const dialog = document.createElement('sl-dialog');
        dialog.label = 'Xác nhận xóa';
        dialog.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px 0">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(239,68,68,0.1);display:flex;align-items:center;justify-content:center">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </div>
                <p style="font-size:15px;color:var(--color-text);text-align:center;margin:0">Bạn có chắc muốn xóa mục này?<br><span style="font-size:13px;color:var(--color-text-muted)">Hành động này không thể hoàn tác.</span></p>
            </div>
            <div slot="footer" class="flex justify-end gap-2">
                <sl-button variant="default" class="btn-no">Hủy</sl-button>
                <sl-button variant="danger" class="btn-yes">Xóa</sl-button>
            </div>
        `;
        document.body.appendChild(dialog);

        const cleanup = (result) => {
            dialog.hide();
            setTimeout(() => dialog.remove(), 300);
            resolve(result);
        };

        dialog.querySelector('.btn-yes').addEventListener('click', () => cleanup(true));
        dialog.querySelector('.btn-no').addEventListener('click', () => cleanup(false));
        dialog.addEventListener('sl-request-close', () => cleanup(false));

        requestAnimationFrame(() => dialog.show());
    });
}

/**
 * Load persisted filter/sort state from sessionStorage
 */
function loadPersistedState() {
    try {
        const saved = sessionStorage.getItem('rr_dashboard_state');
        if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return {};
}

/**
 * Persist filter/sort state to sessionStorage
 */
function persistState(state) {
    try {
        sessionStorage.setItem('rr_dashboard_state', JSON.stringify({
            typeFilter: state.typeFilter,
            statusFilter: state.statusFilter,
            sortBy: state.sortBy,
            timeFilter: state.timeFilter,
        }));
    } catch { /* ignore */ }
}

