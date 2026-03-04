/**
 * Renewal Detail Page — Shows full renewal details + history
 * Route: /renewal/:id
 * Uses renewalDetailView for rendering, manages state & events
 */
import { createRenewalDetailView } from '../views/renewalDetailView.js';
import { createRenewFormView } from '../views/renewFormView.js';
import { createRenewalFormView } from '../views/renewalFormView.js';
import { fetchRenewalById, updateRenewal, deleteRenewal, archiveRenewal, unarchiveRenewal } from '../fetchers/renewalsFetcher.js';
import { fetchHistory, createRenewRecord } from '../fetchers/historyFetcher.js';
import { fetchAuditLog } from '../fetchers/auditFetcher.js';
import { navigate } from '../lib/router.js';
import { showToast } from '../lib/toast.js';
import { showDeleteConfirm, showArchiveConfirm } from '../lib/confirmDialog.js';

export function createRenewalDetailPage({ id }) {
    // === STATE ===
    let state = {
        renewal: null,
        history: [],
        auditLog: [],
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

    const onArchive = async (renewalId) => {
        const confirmed = await showArchiveConfirm();
        if (!confirmed) return;
        try {
            await archiveRenewal(renewalId);
            showToast('Đã lưu trữ dịch vụ', 'success');
            window.dispatchEvent(new CustomEvent('renewals-changed'));
            navigate('/');
        } catch (err) {
            console.error('Archive failed:', err);
            showToast('Lưu trữ thất bại', 'danger');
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
        onArchive,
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
        const [renewal, history, auditLog] = await Promise.all([
            fetchRenewalById(id),
            fetchHistory(id),
            fetchAuditLog(id),
        ]);
        state = { ...state, renewal, history, auditLog, loading: false };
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
