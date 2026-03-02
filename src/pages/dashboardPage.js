/**
 * Dashboard Page — Logic + State for dashboard
 * Manages: renewals list, search, filter, sort, CRUD modals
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
    let state = {
        renewals: [],
        filteredRenewals: [],
        searchQuery: '',
        typeFilter: 'all',
        sortBy: 'expiry_asc',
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
        state = { ...state, typeFilter: type };
        applyFilters();
    };

    const onSort = (sortBy) => {
        state = { ...state, sortBy };
        applyFilters();
    };

    const onAddClick = () => {
        state = { ...state, showForm: true, isEdit: false, editId: null, formData: null };
        formView.update(state);
    };

    const onEdit = async (id) => {
        try {
            const renewal = await fetchRenewalById(id);
            state = { ...state, showForm: true, isEdit: true, editId: id, formData: renewal };
            formView.update(state);
        } catch (err) {
            console.error('Failed to load renewal for edit:', err);
            showToast('Không thể tải dữ liệu', 'danger');
        }
    };

    const onDelete = async (id) => {
        if (!confirm('Bạn có chắc muốn xóa mục này?')) return;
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

        // Add reminder level to each item
        items = items.map(r => ({
            ...r,
            reminder: getReminderLevel(r.expiry_date),
        }));

        state = { ...state, filteredRenewals: items };
        dashboardView.update(state);
    }

    // === CREATE VIEWS ===
    const dashboardView = createDashboardView({
        onAddClick,
        onSearch,
        onFilterType,
        onSort,
        onRenew,
        onEdit,
        onDelete,
        onThemeToggle,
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
