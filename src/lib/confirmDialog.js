/**
 * Confirmation Dialogs — shared Shoelace dialog utilities
 * Usage: const ok = await showDeleteConfirm();
 *        const ok = await showImportConfirm(10, 5);
 */

/**
 * Show delete confirmation dialog
 * @returns {Promise<boolean>}
 */
export function showDeleteConfirm() {
    return showConfirmDialog({
        label: 'Xác nhận xóa',
        iconColor: '#EF4444',
        iconBg: 'rgba(239,68,68,0.1)',
        iconSvg: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>',
        message: 'Bạn có chắc muốn xóa mục này?',
        subMessage: 'Hành động này không thể hoàn tác.',
        confirmText: 'Xóa',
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
