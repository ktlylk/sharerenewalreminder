/**
 * Dashboard Page — Logic + State for dashboard
 * Manages: renewals list, search, filter, sort, time filter, CRUD modals
 */
import { createDashboardView } from '../views/dashboardView.js';
import { createRenewalFormView } from '../views/renewalFormView.js';
import { createRenewFormView } from '../views/renewFormView.js';
import { fetchRenewals, createRenewal, updateRenewal, deleteRenewal, fetchRenewalById, archiveRenewal, unarchiveRenewal } from '../fetchers/renewalsFetcher.js';
import { createRenewRecord } from '../fetchers/historyFetcher.js';
import { getReminderLevel } from '../reminder.js';
import { toggleTheme } from '../lib/theme.js';
import { navigate } from '../lib/router.js';
import { daysRemaining } from '../lib/formatDate.js';
import { showToast } from '../lib/toast.js';
import { showDeleteConfirm, showArchiveConfirm } from '../lib/confirmDialog.js';
import { loadPersistedState, persistState } from '../lib/filterPersistence.js';
import { fetchSettings } from '../fetchers/settingsFetcher.js';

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
        // Test notify
        showTestNotify: false,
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
            showToast('Đã chuyển vào thùng rác', 'success');
            window.dispatchEvent(new CustomEvent('renewals-changed'));
        } catch (err) {
            console.error('Delete failed:', err);
            showToast('Xóa thất bại', 'danger');
        }
    };

    const onArchive = async (id) => {
        const confirmed = await showArchiveConfirm();
        if (!confirmed) return;
        try {
            await archiveRenewal(id);
            state = { ...state, renewals: state.renewals.map(r => r.id === id ? { ...r, archived_at: new Date().toISOString() } : r) };
            applyFilters();
            showToast('Đã lưu trữ dịch vụ', 'success');
            window.dispatchEvent(new CustomEvent('renewals-changed'));
        } catch (err) {
            console.error('Archive failed:', err);
            showToast('Lưu trữ thất bại', 'danger');
        }
    };

    const onUnarchive = async (id) => {
        try {
            await unarchiveRenewal(id);
            state = { ...state, renewals: state.renewals.map(r => r.id === id ? { ...r, archived_at: null } : r) };
            applyFilters();
            showToast('Đã khôi phục dịch vụ', 'success');
            window.dispatchEvent(new CustomEvent('renewals-changed'));
        } catch (err) {
            console.error('Unarchive failed:', err);
            showToast('Khôi phục thất bại', 'danger');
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

        // Time filter — range-based: [cutoff, upperBound]
        if (state.timeFilter && state.timeFilter !== 'all') {
            const now = new Date();
            let cutoff, upperBound;
            switch (state.timeFilter) {
                case '1_month':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                    upperBound = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
                    break;
                case '3_months':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
                    upperBound = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
                    break;
                case '6_months':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
                    upperBound = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
                    break;
                case '12_months':
                    cutoff = new Date(now.getFullYear(), now.getMonth() - 12, now.getDate());
                    upperBound = new Date(now.getFullYear(), now.getMonth() + 12, now.getDate());
                    break;
                case 'this_year':
                    cutoff = new Date(now.getFullYear(), 0, 1);
                    upperBound = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
                    break;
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
                items = items.filter(r => {
                    const exp = new Date(r.expiry_date);
                    return exp >= cutoff && exp <= upperBound;
                });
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
            if (state.statusFilter === 'archived') {
                items = items.filter(r => r.archived_at != null);
            } else {
                // Exclude archived from urgency filters
                items = items.filter(r => r.archived_at == null);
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
        } else {
            // Default 'all': exclude archived
            items = items.filter(r => r.archived_at == null);
        }

        // Sort
        switch (state.sortBy) {
            case 'expiry_asc':
                items.sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));
                break;
            case 'created_desc':
                items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                break;
            case 'updated_desc':
                items.sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));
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
        onArchive,
        onUnarchive,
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
    // Load renewals + settings in parallel
    Promise.all([
        fetchRenewals({ includeArchived: true }),
        fetchSettings().catch(() => ({})),
    ]).then(([renewals, settings]) => {
        state = {
            ...state,
            renewals,
            loading: false,
            showTestNotify: settings.show_test_notify === true,
        };
        applyFilters();
    }).catch(err => {
        console.error('Failed to fetch renewals:', err);
        state = { ...state, loading: false };
        applyFilters();
        showToast('Không thể tải dữ liệu từ server', 'danger');
    });

    // Listen for test-notify setting change from Settings page
    const onTestNotifyChanged = (e) => {
        state = { ...state, showTestNotify: e.detail.enabled };
        applyFilters();
    };
    window.addEventListener('test-notify-changed', onTestNotifyChanged);

    // BUG-04 + PERF-05: Cleanup function to prevent memory leaks
    const cleanup = () => {
        window.removeEventListener('test-notify-changed', onTestNotifyChanged);
    };

    return { root: dashboardView.root, cleanup };
}

