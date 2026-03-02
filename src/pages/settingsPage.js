/**
 * Settings Page — Logic + State for settings
 * Manages: theme toggle, data export/import
 */
import { createSettingsView } from '../views/settingsView.js';
import { getTheme, setTheme } from '../lib/theme.js';
import { fetchAllRenewals, importRenewals } from '../fetchers/renewalsFetcher.js';
import { fetchAllHistory, importHistory } from '../fetchers/historyFetcher.js';

export function createSettingsPage() {
    // === STATE ===
    let state = {
        theme: getTheme(),
        exporting: false,
        importing: false,
        statusMessage: null,
        statusType: null,
    };

    // === EVENT HANDLERS ===
    const onThemeChange = (theme) => {
        setTheme(theme);
        state = { ...state, theme };
        settingsView.update(state);

        // Dispatch event so topbar icon updates
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme } }));
    };

    const onExport = async () => {
        state = { ...state, exporting: true, statusMessage: null };
        settingsView.update(state);

        try {
            const [renewals, history] = await Promise.all([
                fetchAllRenewals(),
                fetchAllHistory(),
            ]);

            const backup = {
                app: 'renewal-reminder',
                version: '1.0',
                exported_at: new Date().toISOString(),
                data: {
                    renewals,
                    renewal_history: history,
                },
            };

            const json = JSON.stringify(backup, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            const date = new Date().toISOString().slice(0, 10);
            a.download = `renewal-reminder-backup-${date}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            state = {
                ...state,
                exporting: false,
                statusMessage: `Xuất thành công: ${renewals.length} dịch vụ, ${history.length} lịch sử gia hạn`,
                statusType: 'success',
            };
            settingsView.update(state);
            showToast('Xuất dữ liệu thành công!', 'success');
        } catch (err) {
            console.error('Export failed:', err);
            state = {
                ...state,
                exporting: false,
                statusMessage: 'Xuất dữ liệu thất bại: ' + (err.message || 'Lỗi không xác định'),
                statusType: 'error',
            };
            settingsView.update(state);
            showToast('Xuất dữ liệu thất bại', 'danger');
        }
    };

    const onImportFile = async (file) => {
        try {
            const text = await file.text();
            const data = JSON.parse(text);

            // Validate structure
            if (!data?.app || data.app !== 'renewal-reminder' || !data?.data) {
                showToast('File không đúng định dạng Renewal Reminder', 'warning');
                return;
            }

            const renewals = data.data.renewals || [];
            const history = data.data.renewal_history || [];

            // Show confirmation
            const confirmed = await showImportConfirm(renewals.length, history.length);
            if (!confirmed) return;

            state = { ...state, importing: true, statusMessage: null };
            settingsView.update(state);

            // Import renewals first (history has FK references)
            let importedRenewals = 0;
            let importedHistory = 0;

            if (renewals.length > 0) {
                importedRenewals = await importRenewals(renewals);
            }
            if (history.length > 0) {
                importedHistory = await importHistory(history);
            }

            state = {
                ...state,
                importing: false,
                statusMessage: `Nhập thành công: ${importedRenewals} dịch vụ, ${importedHistory} lịch sử gia hạn`,
                statusType: 'success',
            };
            settingsView.update(state);
            showToast('Nhập dữ liệu thành công!', 'success');
        } catch (err) {
            console.error('Import failed:', err);
            const message = err instanceof SyntaxError
                ? 'File JSON không hợp lệ'
                : (err.message || 'Lỗi không xác định');
            state = {
                ...state,
                importing: false,
                statusMessage: 'Nhập dữ liệu thất bại: ' + message,
                statusType: 'error',
            };
            settingsView.update(state);
            showToast('Nhập dữ liệu thất bại: ' + message, 'danger');
        }
    };

    // === CREATE VIEW ===
    const settingsView = createSettingsView({
        onThemeChange,
        onExport,
        onImportFile,
    });

    return { root: settingsView.root };
}

/**
 * Show toast notification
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
    requestAnimationFrame(() => alert.toast?.());
}

/**
 * Show import confirmation dialog
 * @param {number} renewalsCount
 * @param {number} historyCount
 * @returns {Promise<boolean>}
 */
function showImportConfirm(renewalsCount, historyCount) {
    return new Promise((resolve) => {
        const dialog = document.createElement('sl-dialog');
        dialog.label = 'Xác nhận nhập dữ liệu';
        dialog.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px 0">
                <div style="width:56px;height:56px;border-radius:50%;background:rgba(99,102,241,0.1);display:flex;align-items:center;justify-content:center">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </div>
                <div style="text-align:center">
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
                </div>
            </div>
            <div slot="footer" class="flex justify-end gap-2">
                <sl-button variant="default" class="btn-no">Hủy</sl-button>
                <sl-button variant="primary" class="btn-yes">Nhập dữ liệu</sl-button>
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
