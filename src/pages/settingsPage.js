/**
 * Settings Page — Logic + State for settings
 * Manages: theme toggle, notifications (push + telegram), data export/import
 */
import { createSettingsView } from '../views/settingsView.js';
import { getTheme, setTheme } from '../lib/theme.js';
import { fetchAllRenewals, importRenewals } from '../fetchers/renewalsFetcher.js';
import { fetchAllHistory, importHistory } from '../fetchers/historyFetcher.js';
import { fetchSettings, updateSetting } from '../fetchers/settingsFetcher.js';
import { isPushSupported, getPushStatus, isSubscribed, subscribePush, unsubscribePush } from '../push.js';
import { showToast } from '../lib/toast.js';
import { showImportConfirm } from '../lib/confirmDialog.js';

export function createSettingsPage() {
    // === STATE ===
    let state = {
        theme: getTheme(),
        pushStatus: 'checking',
        pushSubscribed: false,
        telegramSettings: { enabled: false, bot_token: '', chat_id: '' },
        telegramStatus: null,
        telegramStatusType: null,
        showTestNotify: false,
        exporting: false,
        importing: false,
        statusMessage: null,
        statusType: null,
    };

    // === THEME HANDLER ===
    const onThemeChange = (theme) => {
        setTheme(theme);
        state = { ...state, theme };
        settingsView.update(state);
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme } }));
    };

    // === PUSH NOTIFICATION HANDLERS ===
    const checkPushStatus = async () => {
        const pushStatus = await getPushStatus();
        const pushSubscribed = await isSubscribed();
        state = { ...state, pushStatus, pushSubscribed };
        settingsView.update(state);
    };

    const onPushToggle = async () => {
        try {
            if (state.pushSubscribed) {
                await unsubscribePush();
                showToast('Đã tắt thông báo Push', 'success');
            } else {
                await subscribePush();
                showToast('Đã bật thông báo Push!', 'success');
            }
            await checkPushStatus();
        } catch (err) {
            console.error('[Settings] Push toggle error:', err);
            showToast(err.message, 'danger');
            await checkPushStatus();
        }
    };

    // === TELEGRAM HANDLERS ===
    const onTelegramSave = async (telegramConfig) => {
        try {
            await updateSetting('telegram', telegramConfig);
            state = {
                ...state,
                telegramSettings: telegramConfig,
                telegramStatus: 'Đã lưu cài đặt Telegram!',
                telegramStatusType: 'success',
            };
            settingsView.update(state);
            showToast('Đã lưu cài đặt Telegram', 'success');
        } catch (err) {
            console.error('[Settings] Telegram save error:', err);
            state = {
                ...state,
                telegramStatus: 'Lưu thất bại: ' + (err.message || 'Lỗi'),
                telegramStatusType: 'error',
            };
            settingsView.update(state);
            showToast('Lưu cài đặt Telegram thất bại', 'danger');
        }
    };

    // === TEST NOTIFY TOGGLE HANDLER ===
    const onTestNotifyToggle = async (enabled) => {
        try {
            await updateSetting('show_test_notify', enabled);
            state = { ...state, showTestNotify: enabled };
            settingsView.update(state);
            window.dispatchEvent(new CustomEvent('test-notify-changed', { detail: { enabled } }));
            showToast(enabled ? 'Đã bật test thông báo trên card' : 'Đã tắt test thông báo trên card', 'success');
        } catch (err) {
            console.error('[Settings] Test notify toggle error:', err);
            showToast('Lưu cài đặt thất bại', 'danger');
        }
    };

    const onTelegramTest = async ({ bot_token, chat_id }) => {
        try {
            state = {
                ...state,
                telegramStatus: 'Đang gửi tin nhắn thử...',
                telegramStatusType: 'info',
            };
            settingsView.update(state);

            const telegramUrl = `https://api.telegram.org/bot${bot_token}/sendMessage`;
            const response = await fetch(telegramUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chat_id,
                    text: `✅ *Renewal Reminder — Test*\n\nKết nối Telegram Bot thành công!\n📅 ${new Date().toLocaleString('vi-VN')}`,
                    parse_mode: 'Markdown',
                }),
            });

            const result = await response.json();

            if (!result.ok) {
                throw new Error(result.description || 'Telegram API error');
            }

            state = {
                ...state,
                telegramStatus: '✅ Gửi thử thành công! Kiểm tra Telegram.',
                telegramStatusType: 'success',
            };
            settingsView.update(state);
            showToast('Gửi tin nhắn thử thành công!', 'success');
        } catch (err) {
            console.error('[Settings] Telegram test error:', err);
            state = {
                ...state,
                telegramStatus: '❌ Gửi thất bại: ' + (err.message || 'Lỗi không xác định'),
                telegramStatusType: 'error',
            };
            settingsView.update(state);
            showToast('Gửi thử thất bại: ' + err.message, 'danger');
        }
    };

    // === EXPORT/IMPORT HANDLERS ===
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
        onPushToggle,
        onTelegramSave,
        onTelegramTest,
        onTestNotifyToggle,
        onExport,
        onImportFile,
    });

    // === INIT: Load settings + check push ===
    (async () => {
        try {
            // Check push status
            await checkPushStatus();

            // Load telegram settings from DB
            const settings = await fetchSettings();
            if (settings.telegram) {
                state = { ...state, telegramSettings: settings.telegram };
            }
            // Load test notify setting
            state = { ...state, showTestNotify: settings.show_test_notify === true };
            settingsView.update(state);
        } catch (err) {
            console.error('[Settings] Init error:', err);
        }
    })();

    return { root: settingsView.root };
}
