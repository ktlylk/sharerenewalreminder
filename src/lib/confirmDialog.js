/**
 * Confirmation Dialogs — shared Shoelace dialog utilities
 * Usage: const ok = await showDeleteConfirm();
 *        const ok = await showImportConfirm(10, 5);
 *        const ok = await showPermanentDeleteConfirm();
 *        const ok = await showEmptyTrashConfirm(3);
 */

/**
 * Show soft delete confirmation dialog (move to trash)
 * @returns {Promise<boolean>}
 */
export function showDeleteConfirm() {
    return showConfirmDialog({
        label: 'Chuyển vào thùng rác',
        iconColor: '#F59E0B',
        iconBg: 'rgba(245,158,11,0.1)',
        iconSvg: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
        message: 'Dịch vụ sẽ được chuyển vào thùng rác.',
        subMessage: 'Tự động xóa vĩnh viễn sau 45 ngày. Bạn có thể khôi phục bất cứ lúc nào.',
        confirmText: 'Chuyển vào thùng rác',
        confirmVariant: 'warning',
    });
}

/**
 * Show archive confirmation dialog
 * @returns {Promise<boolean>}
 */
export function showArchiveConfirm() {
    return showConfirmDialog({
        label: 'Lưu trữ dịch vụ',
        iconColor: '#6366F1',
        iconBg: 'rgba(99,102,241,0.1)',
        iconSvg: '<rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><path d="M4 10v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10"/><line x1="10" y1="16" x2="14" y2="16"/>',
        message: 'Dịch vụ sẽ được lưu trữ.',
        subMessage: 'Dịch vụ sẽ không hiển thị trong danh sách và không nhận thông báo. Bạn có thể khôi phục bất cứ lúc nào.',
        confirmText: 'Lưu trữ',
        confirmVariant: 'primary',
    });
}

/**
 * Show permanent delete confirmation dialog (from trash)
 * @returns {Promise<boolean>}
 */
export function showPermanentDeleteConfirm() {
    return showConfirmDialog({
        label: 'Xóa vĩnh viễn',
        iconColor: '#EF4444',
        iconBg: 'rgba(239,68,68,0.1)',
        iconSvg: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
        message: 'Hành động xóa vĩnh viễn không thể khôi phục.',
        subMessage: 'Dữ liệu sẽ bị mất hoàn toàn, bao gồm lịch sử gia hạn.',
        confirmText: 'Xóa vĩnh viễn',
        confirmVariant: 'danger',
    });
}

/**
 * Show empty trash confirmation dialog
 * @param {number} count - Number of items to be purged
 * @returns {Promise<boolean>}
 */
export function showEmptyTrashConfirm(count) {
    return showConfirmDialog({
        label: 'Dọn sạch thùng rác',
        iconColor: '#EF4444',
        iconBg: 'rgba(239,68,68,0.1)',
        iconSvg: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
        bodyHtml: `
            <div style="text-align:center">
                <p style="font-size:15px;color:var(--color-text);margin:0 0 8px">Bạn sắp xóa vĩnh viễn <strong>${count}</strong> mục.</p>
                <p style="font-size:13px;color:var(--color-text-muted);margin:0">Hành động này không thể hoàn tác. Tất cả dữ liệu và lịch sử liên quan sẽ bị xóa.</p>
            </div>
        `,
        confirmText: 'Dọn sạch',
        confirmVariant: 'danger',
    });
}

/**
 * Show import confirmation dialog
 * @param {number} renewalsCount
 * @param {number} historyCount
 * @returns {Promise<boolean>}
 */
export function showImportConfirm(renewalsCount, historyCount) {
    return showConfirmDialog({
        label: 'Xác nhận nhập dữ liệu',
        iconColor: '#6366F1',
        iconBg: 'rgba(99,102,241,0.1)',
        iconSvg: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
        bodyHtml: `
            <p style="font-size:15px;color:var(--color-text);margin:0 0 8px">Bạn sắp nhập dữ liệu sao lưu:</p>
            <div style="display:flex;gap:16px;justify-content:center">
                <div style="background:var(--color-primary-soft);padding:8px 16px;border-radius:8px;text-align:center">
                    <div style="font-size:20px;font-weight:700;color:var(--color-primary)">${renewalsCount}</div>
                    <div style="font-size:12px;color:var(--color-text-muted)">Dịch vụ</div>
                </div>
                <div style="background:var(--color-primary-soft);padding:8px 16px;border-radius:8px;text-align:center">
                    <div style="font-size:20px;font-weight:700;color:var(--color-primary)">${historyCount}</div>
                    <div style="font-size:12px;color:var(--color-text-muted)">Lịch sử</div>
                </div>
            </div>
            <p style="font-size:13px;color:var(--color-text-muted);margin:12px 0 0">Dữ liệu trùng ID sẽ được ghi đè. Dữ liệu mới sẽ được thêm vào.</p>
        `,
        confirmText: 'Nhập dữ liệu',
        confirmVariant: 'primary',
    });
}

/**
 * Generic confirm dialog builder
 * @param {Object} options
 * @returns {Promise<boolean>}
 */
function showConfirmDialog({ label, iconColor, iconBg, iconSvg, message, subMessage, bodyHtml, confirmText, confirmVariant }) {
    return new Promise((resolve) => {
        const dialog = document.createElement('sl-dialog');
        dialog.label = label;

        const body = bodyHtml || `
            <p style="font-size:15px;color:var(--color-text);text-align:center;margin:0">${message}<br><span style="font-size:13px;color:var(--color-text-muted)">${subMessage}</span></p>
        `;

        dialog.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px 0">
                <div style="width:56px;height:56px;border-radius:50%;background:${iconBg};display:flex;align-items:center;justify-content:center">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconSvg}</svg>
                </div>
                ${body}
            </div>
            <div slot="footer" class="flex justify-end gap-2">
                <sl-button variant="default" class="btn-no">Hủy</sl-button>
                <sl-button variant="${confirmVariant}" class="btn-yes">${confirmText}</sl-button>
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
