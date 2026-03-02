/**
 * Renewal Detail Page — Shows full renewal details + history
 * Route: #/renewal/:id
 * Uses renewalDetailView for rendering, manages state & events
 */
import { createRenewalDetailView } from '../views/renewalDetailView.js';
import { createRenewFormView } from '../views/renewFormView.js';
import { createRenewalFormView } from '../views/renewalFormView.js';
import { fetchRenewalById, updateRenewal, deleteRenewal } from '../fetchers/renewalsFetcher.js';
import { fetchHistory, createRenewRecord } from '../fetchers/historyFetcher.js';
import { navigate } from '../lib/router.js';

export function createRenewalDetailPage({ id }) {
    // === STATE ===
    let state = {
        renewal: null,
        history: [],
        loading: true,
    };

    // === EVENT HANDLERS ===
    const onBack = () => navigate('/');

    const onRenew = (renewalId) => {
        const renewal = state.renewal;
        if (!renewal) return;
        renewView.update({ renewal, showRenew: true, saving: false });
    };

    const onEdit = (renewalId) => {
        const renewal = state.renewal;
        if (!renewal) return;
        formView.update({ showForm: true, isEdit: true, formData: renewal, saving: false });
    };

    const onDelete = async (renewalId) => {
        const confirmed = await showDeleteConfirm();
        if (!confirmed) return;
        try {
            await deleteRenewal(renewalId);
            showToast('Đã xóa thành công', 'success');
            navigate('/');
        } catch (err) {
            console.error('Delete failed:', err);
            showToast('Xóa thất bại', 'danger');
        }
    };

    const onRenewSubmit = async (renewData) => {
        const renewal = state.renewal;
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

            // Reload data
            await loadData();
            renewView.update({ showRenew: false, saving: false });
            showToast('Gia hạn thành công!', 'success');
        } catch (err) {
            console.error('Renew failed:', err);
            renewView.update({ renewal, showRenew: true, saving: false });
            showToast('Gia hạn thất bại: ' + (err.message || 'Lỗi'), 'danger');
        }
    };

    const onFormSubmit = async (formData) => {
        formView.update({ showForm: true, isEdit: true, formData, saving: true });
        try {
            await updateRenewal(id, formData);
            await loadData();
            formView.update({ showForm: false, saving: false });
            showToast('Cập nhật thành công', 'success');
        } catch (err) {
            console.error('Update failed:', err);
            formView.update({ showForm: true, isEdit: true, formData, saving: false });
            showToast('Cập nhật thất bại: ' + (err.message || 'Lỗi'), 'danger');
        }
    };

    // === CREATE VIEWS ===
    const detailView = createRenewalDetailView({
        onBack,
        onRenew,
        onEdit,
        onDelete,
    });

    const renewView = createRenewFormView({
        onSubmit: onRenewSubmit,
        onCancel: () => renewView.update({ showRenew: false }),
    });

    const formView = createRenewalFormView({
        onSubmit: onFormSubmit,
        onCancel: () => formView.update({ showForm: false }),
    });

    // Append modals to detail view root
    detailView.root.appendChild(renewView.root);
    detailView.root.appendChild(formView.root);

    // === DATA LOADING ===
    async function loadData() {
        const [renewal, history] = await Promise.all([
            fetchRenewalById(id),
            fetchHistory(id),
        ]);
        state = { ...state, renewal, history, loading: false };
        detailView.update(state);

        // Update breadcrumb with actual service name
        if (renewal?.name) {
            window.dispatchEvent(new CustomEvent('breadcrumb:title', {
                detail: { title: renewal.name }
            }));
        }
    }

    // Initial load
    detailView.update(state);
    loadData().catch(err => {
        console.error('Failed to load renewal detail:', err);
        state = { ...state, loading: false };
        detailView.update(state);
    });

    return { root: detailView.root };
}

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
    requestAnimationFrame(() => alert.toast?.());
}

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
