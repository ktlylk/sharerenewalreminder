/**
 * Trash Page — Logic + State for Trash Bin
 * Manages: trashed renewals list, restore, permanent delete, empty trash
 */
import { createTrashView } from '../views/trashView.js';
import { fetchTrashedRenewals, restoreRenewal, hardDeleteRenewal, emptyTrash } from '../fetchers/renewalsFetcher.js';
import { showToast } from '../lib/toast.js';
import { showPermanentDeleteConfirm, showEmptyTrashConfirm } from '../lib/confirmDialog.js';

/**
 * Create the Trash Bin page
 * @returns {{ root: HTMLElement, cleanup?: Function }}
 */
export function createTrashPage() {
    let state = {
        items: [],
        loading: true,
    };

    // === EVENT HANDLERS ===

    const onRestore = async (id) => {
        try {
            await restoreRenewal(id);
            state = {
                ...state,
                items: state.items.filter(r => r.id !== id),
            };
            view.update(state);
            showToast('Đã khôi phục thành công', 'success');
        } catch (err) {
            console.error('Restore failed:', err);
            showToast('Khôi phục thất bại', 'danger');
        }
    };

    const onPermanentDelete = async (id) => {
        const confirmed = await showPermanentDeleteConfirm();
        if (!confirmed) return;

        try {
            await hardDeleteRenewal(id);
            state = {
                ...state,
                items: state.items.filter(r => r.id !== id),
            };
            view.update(state);
            showToast('Đã xóa vĩnh viễn', 'success');
        } catch (err) {
            console.error('Permanent delete failed:', err);
            showToast('Xóa vĩnh viễn thất bại', 'danger');
        }
    };

    const onEmptyTrash = async () => {
        if (state.items.length === 0) return;

        const confirmed = await showEmptyTrashConfirm(state.items.length);
        if (!confirmed) return;

        try {
            await emptyTrash();
            state = {
                ...state,
                items: [],
            };
            view.update(state);
            showToast('Đã dọn sạch thùng rác', 'success');
        } catch (err) {
            console.error('Empty trash failed:', err);
            showToast('Dọn sạch thất bại', 'danger');
        }
    };

    // === VIEW ===

    const view = createTrashView({
        onRestore,
        onPermanentDelete,
        onEmptyTrash,
    });

    // === INIT ===

    async function init() {
        try {
            const items = await fetchTrashedRenewals();
            state = { items, loading: false };
        } catch (err) {
            console.error('Failed to fetch trashed renewals:', err);
            state = { items: [], loading: false };
            showToast('Không thể tải thùng rác', 'danger');
        }
        view.update(state);
    }

    init();
    view.update(state); // Show loading state

    return { root: view.root };
}
