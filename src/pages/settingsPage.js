/**
 * Settings Page — Logic + State for settings
 * Manages: theme toggle, data export/import
 */
import { createSettingsView } from '../views/settingsView.js';
import { getTheme, setTheme } from '../lib/theme.js';
import { fetchAllRenewals, importRenewals } from '../fetchers/renewalsFetcher.js';
import { fetchAllHistory, importHistory } from '../fetchers/historyFetcher.js';
import { showToast } from '../lib/toast.js';
import { showImportConfirm } from '../lib/confirmDialog.js';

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
