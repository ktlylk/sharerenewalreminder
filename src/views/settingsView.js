/**
 * Settings View — UI for app settings
 * Sections: Theme, Notifications (Push + Telegram), Data (Export/Import), About
 * Props: { onThemeChange, onExport, onImportFile, onPushToggle, onTelegramSave, onTelegramTest }
 */
import { icon, icons } from '../icons.js';
import { getTheme } from '../lib/theme.js';

export function createSettingsView(props) {
    const root = document.createElement('div');
    root.className = 'settings-page page-enter';

    root.innerHTML = `
        <div class="settings-container">
            <!-- Theme Section [OPEN by default] -->
            <div class="settings-section">
                <div class="settings-section-header settings-collapsible" data-section="theme">
                    <span id="icon-palette"></span>
                    <h2 class="settings-section-title">Giao diện</h2>
                    <svg class="settings-collapse-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="settings-section-body">
                    <div class="settings-item">
                        <div class="settings-item-info">
                            <span class="settings-item-label">Chế độ hiển thị</span>
                            <span class="settings-item-desc">Chọn giao diện sáng hoặc tối cho ứng dụng</span>
                        </div>
                    </div>
                    <div class="theme-options" id="theme-options">
                        <button class="theme-option" data-theme="light" id="theme-light">
                            <div class="theme-option-preview theme-preview-light">
                                <div class="theme-preview-topbar"></div>
                                <div class="theme-preview-content">
                                    <div class="theme-preview-card"></div>
                                    <div class="theme-preview-card"></div>
                                </div>
                            </div>
                            <div class="theme-option-label">
                                <span id="icon-sun"></span>
                                <span>Sáng</span>
                            </div>
                        </button>
                        <button class="theme-option" data-theme="dark" id="theme-dark">
                            <div class="theme-option-preview theme-preview-dark">
                                <div class="theme-preview-topbar"></div>
                                <div class="theme-preview-content">
                                    <div class="theme-preview-card"></div>
                                    <div class="theme-preview-card"></div>
                                </div>
                            </div>
                            <div class="theme-option-label">
                                <span id="icon-moon"></span>
                                <span>Tối</span>
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Security Section [OPEN by default] -->
            <div class="settings-section">
                <div class="settings-section-header settings-collapsible" data-section="security">
                    <span id="icon-security"></span>
                    <h2 class="settings-section-title">Bảo mật nâng cao</h2>
                    <svg class="settings-collapse-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="settings-section-body">
                    <p class="security-intro">Các tính năng bảo mật tùy chọn. Mặc định <strong>tắt</strong> — bật khi cần tăng cường bảo vệ tài khoản.</p>

                    <!-- 2FA Feature -->
                    <div class="security-feature" id="security-2fa">
                        <div class="security-feature-header">
                            <div class="security-feature-info">
                                <span class="security-feature-icon" id="icon-2fa-feature"></span>
                                <div>
                                    <span class="security-feature-title">Xác minh 2 bước (OTP)</span>
                                    <span class="security-feature-desc">Yêu cầu mã OTP gửi qua email mỗi lần đăng nhập</span>
                                </div>
                            </div>
                            <sl-switch id="two-factor-toggle" size="small"></sl-switch>
                        </div>
                        <div class="security-callout security-callout-on" id="tfa-callout-on" style="display:none">
                            <span class="security-callout-icon" id="icon-tfa-on"></span>
                            <div>
                                <strong>Đang bật:</strong> Mỗi lần đăng nhập cần nhập Password + mã OTP 6-8 số từ email. Bảo mật tối đa chống truy cập trái phép.
                            </div>
                        </div>
                        <div class="security-callout security-callout-off" id="tfa-callout-off">
                            <span class="security-callout-icon" id="icon-tfa-off"></span>
                            <div>
                                <strong>Đang tắt:</strong> Chỉ cần password để đăng nhập. Tiện lợi hơn nhưng kém an toàn nếu mật khẩu bị lộ.
                            </div>
                        </div>
                        <details class="security-guide">
                            <summary><span id="icon-tfa-guide"></span> Hướng dẫn thiết lập</summary>
                            <div class="security-guide-content">
                                <p>Tính năng này sử dụng <strong>Supabase Auth OTP</strong> để gửi mã xác minh.</p>
                                <ol>
                                    <li>Mở <a href="https://supabase.com/dashboard" target="_blank" rel="noopener">Supabase Dashboard</a> → Project Settings → Auth → SMTP</li>
                                    <li>Cấu hình Custom SMTP (Gmail): Host <code>smtp.gmail.com</code>, Port <code>465</code></li>
                                    <li>Nhập email + App Password (tạo tại <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener">Google App Passwords</a>)</li>
                                    <li>Lưu → Bật toggle phía trên</li>
                                </ol>
                                <p class="security-guide-note"><span id="icon-tfa-warn"></span> Nếu chưa cấu hình SMTP trong Supabase, mã OTP sẽ không gửi được và bạn sẽ không thể đăng nhập.</p>
                            </div>
                        </details>
                        <div class="security-test" id="tfa-test-area" style="display:none">
                            <button class="settings-btn settings-btn-outline" id="btn-tfa-test">
                                <span id="icon-tfa-test"></span>
                                <span>Gửi OTP thử</span>
                            </button>
                            <span class="security-test-hint">Gửi mã OTP thử tới email đăng nhập</span>
                            <div class="security-test-status" id="tfa-test-status" style="display:none"></div>
                        </div>
                    </div>

                    <div class="settings-divider"></div>

                    <!-- SMTP Email Alert Feature -->
                    <div class="security-feature" id="security-smtp">
                        <div class="security-feature-header">
                            <div class="security-feature-info">
                                <span class="security-feature-icon" id="icon-smtp-feature"></span>
                                <div>
                                    <span class="security-feature-title">Email cảnh báo thiết bị mới</span>
                                    <span class="security-feature-desc">Gửi email khi phát hiện đăng nhập từ thiết bị/IP lạ</span>
                                </div>
                            </div>
                            <sl-switch id="smtp-toggle" size="small"></sl-switch>
                        </div>
                        <div class="security-callout security-callout-on" id="smtp-callout-on" style="display:none">
                            <span class="security-callout-icon" id="icon-smtp-on"></span>
                            <div>
                                <strong>Đang bật:</strong> Tự động gửi email cảnh báo khi phát hiện đăng nhập từ thiết bị mới (IP/trình duyệt khác).
                            </div>
                        </div>
                        <div class="security-callout security-callout-off" id="smtp-callout-off">
                            <span class="security-callout-icon" id="icon-smtp-off"></span>
                            <div>
                                <strong>Đang tắt:</strong> Không nhận email cảnh báo khi có đăng nhập bất thường.
                            </div>
                        </div>

                        <!-- SMTP Credentials Form -->
                        <div class="smtp-form" id="smtp-fields" style="display:none">
                            <sl-input
                                id="smtp-user"
                                label="Email Gmail"
                                type="email"
                                placeholder="your-email@gmail.com"
                                size="small"
                                clearable
                            ></sl-input>

                            <sl-input
                                id="smtp-pass"
                                label="App Password"
                                type="password"
                                placeholder="xxxx xxxx xxxx xxxx"
                                size="small"
                                password-toggle
                                clearable
                            ></sl-input>

                            <p class="smtp-help">Tạo App Password tại <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener">Google App Passwords</a> (cần bật 2FA cho tài khoản Google).</p>

                            <div class="smtp-actions">
                                <button class="settings-btn settings-btn-outline" id="btn-smtp-test">
                                    <span id="icon-smtp-test"></span>
                                    <span>Gửi thử</span>
                                </button>
                                <button class="settings-btn settings-btn-primary" id="btn-smtp-save" disabled>
                                    <span id="icon-smtp-save"></span>
                                    <span>Lưu cài đặt</span>
                                </button>
                            </div>
                            <div class="smtp-status" id="smtp-status" style="display:none"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Notification Section [OPEN by default] -->
            <div class="settings-section">
                <div class="settings-section-header settings-collapsible" data-section="notifications">
                    <span id="icon-bell-section"></span>
                    <h2 class="settings-section-title">Thông báo</h2>
                    <svg class="settings-collapse-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="settings-section-body">
                    <!-- Web Push -->
                    <div class="settings-item">
                        <div class="settings-item-info">
                            <span class="settings-item-label">Web Push</span>
                            <span class="settings-item-desc">Nhận thông báo trực tiếp trên trình duyệt khi dịch vụ sắp hết hạn</span>
                        </div>
                        <div class="notification-push-controls">
                            <div class="push-status" id="push-status">
                                <span class="push-status-dot" id="push-status-dot"></span>
                                <span class="push-status-text" id="push-status-text">Đang kiểm tra...</span>
                            </div>
                            <button class="settings-btn settings-btn-primary" id="btn-push-toggle">
                                <span id="icon-push-toggle"></span>
                                <span id="push-toggle-text">Bật thông báo</span>
                            </button>
                        </div>
                    </div>

                    <div class="settings-divider"></div>

                    <!-- Telegram -->
                    <div class="settings-item settings-item-column">
                        <div class="settings-item-info">
                            <span class="settings-item-label">
                                <span id="icon-telegram-label"></span>
                                Telegram Bot
                            </span>
                            <span class="settings-item-desc">Gửi cảnh báo gia hạn qua Telegram Bot mỗi sáng 8h</span>
                        </div>

                        <div class="telegram-form" id="telegram-form">
                            <div class="telegram-toggle-row">
                                <span class="telegram-toggle-label">Bật Telegram</span>
                                <sl-switch id="telegram-enabled" size="small"></sl-switch>
                            </div>

                            <div class="telegram-fields" id="telegram-fields">
                                <sl-input
                                    id="telegram-bot-token"
                                    label="Bot Token"
                                    type="password"
                                    placeholder="123456:ABC-DEF..."
                                    size="small"
                                    password-toggle
                                    clearable
                                ></sl-input>

                                <sl-input
                                    id="telegram-chat-id"
                                    label="Chat ID"
                                    placeholder="-1001234567890"
                                    size="small"
                                    clearable
                                ></sl-input>

                                <div class="telegram-actions">
                                    <button class="settings-btn settings-btn-outline" id="btn-telegram-test" disabled>
                                        <span id="icon-telegram-test"></span>
                                        <span>Gửi thử</span>
                                    </button>
                                    <button class="settings-btn settings-btn-primary" id="btn-telegram-save" disabled>
                                        <span id="icon-telegram-save"></span>
                                        <span>Lưu cài đặt</span>
                                    </button>
                                </div>
                            </div>

                            <div class="telegram-status" id="telegram-status" style="display:none"></div>
                        </div>
                    </div>

                    <div class="settings-divider"></div>

                    <!-- Test Notify Toggle -->
                    <div class="settings-item">
                        <div class="settings-item-info">
                            <span class="settings-item-label">
                                <span id="icon-test-notify-label"></span>
                                Test thông báo trên card
                            </span>
                            <span class="settings-item-desc">Hiện nút gửi thông báo thử trên mỗi thẻ dịch vụ ở Dashboard</span>
                        </div>
                        <sl-switch id="test-notify-toggle" size="small"></sl-switch>
                    </div>
                </div>
            </div>

            <!-- Data Section [COLLAPSED by default] -->
            <div class="settings-section">
                <div class="settings-section-header settings-collapsible" data-section="data" data-collapsed="true">
                    <span id="icon-data"></span>
                    <h2 class="settings-section-title">Dữ liệu</h2>
                    <svg class="settings-collapse-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="settings-section-body">
                    <div class="settings-item">
                        <div class="settings-item-info">
                            <span class="settings-item-label">Xuất dữ liệu (JSON)</span>
                            <span class="settings-item-desc">Tải về toàn bộ dịch vụ và lịch sử gia hạn dưới dạng file JSON</span>
                        </div>
                        <button class="settings-btn settings-btn-primary" id="btn-export">
                            <span id="icon-download"></span>
                            <span>Xuất dữ liệu</span>
                        </button>
                    </div>
                    <div class="settings-divider"></div>
                    <div class="settings-item">
                        <div class="settings-item-info">
                            <span class="settings-item-label">Nhập dữ liệu (JSON)</span>
                            <span class="settings-item-desc">Khôi phục dữ liệu từ file JSON đã sao lưu trước đó</span>
                        </div>
                        <button class="settings-btn settings-btn-outline" id="btn-import">
                            <span id="icon-upload"></span>
                            <span>Nhập dữ liệu</span>
                        </button>
                        <input type="file" id="file-import" accept=".json" style="display:none" />
                    </div>
                </div>
            </div>

            <!-- About Section [COLLAPSED by default] -->
            <div class="settings-section">
                <div class="settings-section-header settings-collapsible" data-section="about" data-collapsed="true">
                    <span id="icon-info"></span>
                    <h2 class="settings-section-title">Thông tin ứng dụng</h2>
                    <svg class="settings-collapse-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="settings-section-body">
                    <div class="about-grid">
                        <div class="about-item">
                            <span class="about-label">Ứng dụng</span>
                            <span class="about-value">Renewal Reminder</span>
                        </div>
                        <div class="about-item">
                            <span class="about-label">PHIÊN BẢN</span>
                            <span class="about-value">1.2.0</span>
                        </div>
                        <div class="about-item">
                            <span class="about-label">Frontend</span>
                            <span class="about-value">Vite + Vanilla JS</span>
                        </div>
                        <div class="about-item">
                            <span class="about-label">Database</span>
                            <span class="about-value">Supabase (PostgreSQL)</span>
                        </div>
                        <div class="about-item">
                            <span class="about-label">UI Components</span>
                            <span class="about-value">Shoelace + Lucide Icons</span>
                        </div>
                        <div class="about-item">
                            <span class="about-label">CSS</span>
                            <span class="about-value">Tailwind CSS v4</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Status bar -->
        <div class="settings-status" id="settings-status" style="display:none"></div>
    `;

    // Inject icons
    requestAnimationFrame(() => {
        const set = (sel, ic, sz = 20) => {
            const el = root.querySelector(sel);
            if (el) el.appendChild(icon(ic, sz));
        };
        set('#icon-palette', icons.palette);
        set('#icon-sun', icons.sun, 16);
        set('#icon-moon', icons.moon, 16);
        set('#icon-security', icons.shield);
        set('#icon-2fa-feature', icons.shield, 18);
        set('#icon-smtp-feature', icons.mail, 18);
        set('#icon-smtp-save', icons.check, 16);
        // Security callout icons
        set('#icon-tfa-on', icons.check, 14);
        set('#icon-tfa-off', icons.info, 14);
        set('#icon-tfa-guide', icons.file, 14);
        set('#icon-tfa-warn', icons.alert, 14);
        set('#icon-smtp-on', icons.check, 14);
        set('#icon-smtp-off', icons.info, 14);
        // Test button icons
        set('#icon-tfa-test', icons.send, 14);
        set('#icon-smtp-test', icons.send, 14);
        set('#icon-bell-section', icons.bell);
        set('#icon-push-toggle', icons.bellRing, 16);
        set('#icon-telegram-label', icons.messageSquare, 16);
        set('#icon-telegram-test', icons.send, 16);
        set('#icon-telegram-save', icons.check, 16);
        set('#icon-test-notify-label', icons.bellRing, 16);
        set('#icon-data', icons.hardDrive);
        set('#icon-download', icons.download, 16);
        set('#icon-upload', icons.upload, 16);
        set('#icon-info', icons.info);

        // Initialize collapsible sections
        root.querySelectorAll('.settings-collapsible').forEach(header => {
            const body = header.nextElementSibling;
            if (!body) return;
            const isCollapsed = header.getAttribute('data-collapsed') === 'true';
            if (isCollapsed) {
                body.style.display = 'none';
                header.classList.add('collapsed');
            }
        });
    });

    // Collapsible section click handlers
    root.addEventListener('click', (e) => {
        const header = e.target.closest('.settings-collapsible');
        if (!header) return;
        const body = header.nextElementSibling;
        if (!body) return;
        const isCollapsed = header.classList.toggle('collapsed');
        body.style.display = isCollapsed ? 'none' : '';
        header.setAttribute('data-collapsed', isCollapsed ? 'true' : 'false');
    });

    // Theme options
    const themeOptions = root.querySelector('#theme-options');
    themeOptions.addEventListener('click', (e) => {
        const btn = e.target.closest('.theme-option');
        if (!btn) return;
        const theme = btn.dataset.theme;
        if (theme && props.onThemeChange) {
            props.onThemeChange(theme);
        }
    });

    // Push toggle button
    root.querySelector('#btn-push-toggle').addEventListener('click', () => {
        if (props.onPushToggle) props.onPushToggle();
    });

    // Telegram form controls
    const telegramEnabled = root.querySelector('#telegram-enabled');
    const telegramFields = root.querySelector('#telegram-fields');
    const telegramBotToken = root.querySelector('#telegram-bot-token');
    const telegramChatId = root.querySelector('#telegram-chat-id');
    const btnTelegramTest = root.querySelector('#btn-telegram-test');
    const btnTelegramSave = root.querySelector('#btn-telegram-save');

    // Toggle telegram fields visibility
    telegramEnabled.addEventListener('sl-change', () => {
        const enabled = telegramEnabled.checked;
        telegramFields.style.display = enabled ? 'flex' : 'none';
    });

    // Enable save/test buttons when inputs change
    const enableTelegramButtons = () => {
        const hasToken = telegramBotToken.value.trim().length > 0;
        const hasChatId = telegramChatId.value.trim().length > 0;
        btnTelegramTest.disabled = !(hasToken && hasChatId);
        btnTelegramSave.disabled = false;
    };

    telegramBotToken.addEventListener('sl-input', enableTelegramButtons);
    telegramChatId.addEventListener('sl-input', enableTelegramButtons);

    // Telegram save
    btnTelegramSave.addEventListener('click', () => {
        if (props.onTelegramSave) {
            props.onTelegramSave({
                enabled: telegramEnabled.checked,
                bot_token: telegramBotToken.value.trim(),
                chat_id: telegramChatId.value.trim(),
            });
        }
    });

    // Telegram test — SEC-03: no sensitive data sent to handler, server reads from DB
    btnTelegramTest.addEventListener('click', () => {
        if (props.onTelegramTest) {
            props.onTelegramTest();
        }
    });

    // Export button
    root.querySelector('#btn-export').addEventListener('click', () => {
        if (props.onExport) props.onExport();
    });

    // Import button + file input
    const fileInput = root.querySelector('#file-import');
    root.querySelector('#btn-import').addEventListener('click', () => {
        fileInput.click();
    });
    // 2FA toggle
    const twoFactorToggle = root.querySelector('#two-factor-toggle');
    const tfaTestArea = root.querySelector('#tfa-test-area');
    twoFactorToggle.addEventListener('sl-change', () => {
        if (props.onTwoFactorToggle) {
            props.onTwoFactorToggle(twoFactorToggle.checked);
        }
        // Toggle callouts + test area
        root.querySelector('#tfa-callout-on').style.display = twoFactorToggle.checked ? 'flex' : 'none';
        root.querySelector('#tfa-callout-off').style.display = twoFactorToggle.checked ? 'none' : 'flex';
        tfaTestArea.style.display = twoFactorToggle.checked ? 'flex' : 'none';
    });

    // 2FA test button
    root.querySelector('#btn-tfa-test').addEventListener('click', () => {
        if (props.onTfaTest) props.onTfaTest();
    });

    // SMTP toggle
    const smtpToggle = root.querySelector('#smtp-toggle');
    const smtpFields = root.querySelector('#smtp-fields');
    const smtpUser = root.querySelector('#smtp-user');
    const smtpPass = root.querySelector('#smtp-pass');
    const btnSmtpSave = root.querySelector('#btn-smtp-save');

    smtpToggle.addEventListener('sl-change', () => {
        if (props.onSmtpToggle) {
            props.onSmtpToggle(smtpToggle.checked);
        }
        // Toggle callouts + form
        root.querySelector('#smtp-callout-on').style.display = smtpToggle.checked ? 'flex' : 'none';
        root.querySelector('#smtp-callout-off').style.display = smtpToggle.checked ? 'none' : 'flex';
        smtpFields.style.display = smtpToggle.checked ? 'flex' : 'none';
    });

    // SMTP test button
    root.querySelector('#btn-smtp-test').addEventListener('click', () => {
        if (props.onSmtpTest) props.onSmtpTest();
    });

    // Enable SMTP save button on input change
    const enableSmtpSave = () => { btnSmtpSave.disabled = false; };
    smtpUser.addEventListener('sl-input', enableSmtpSave);
    smtpPass.addEventListener('sl-input', enableSmtpSave);

    // SMTP save
    btnSmtpSave.addEventListener('click', () => {
        if (props.onSmtpSave) {
            props.onSmtpSave({
                smtp_user: smtpUser.value.trim(),
                smtp_pass: smtpPass.value.trim(),
            });
            btnSmtpSave.disabled = true;
        }
    });

    // Test notify toggle
    const testNotifyToggle = root.querySelector('#test-notify-toggle');
    testNotifyToggle.addEventListener('sl-change', () => {
        if (props.onTestNotifyToggle) {
            props.onTestNotifyToggle(testNotifyToggle.checked);
        }
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (props.onImportFile) props.onImportFile(file);
        fileInput.value = ''; // reset for re-select
    });


    // Update function
    function update(state) {
        // Update active theme option
        const currentTheme = state?.theme || getTheme();
        root.querySelectorAll('.theme-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === currentTheme);
        });

        // Update push status
        if (state?.pushStatus !== undefined) {
            updatePushUI(state.pushStatus, state.pushSubscribed);
        }

        // Update telegram settings
        if (state?.telegramSettings) {
            updateTelegramUI(state.telegramSettings);
        }

        // Update telegram status message
        if (state?.telegramStatus) {
            const statusEl = root.querySelector('#telegram-status');
            statusEl.style.display = 'flex';
            statusEl.className = `telegram-status ${state.telegramStatusType || 'info'}`;
            statusEl.textContent = state.telegramStatus;
            setTimeout(() => { statusEl.style.display = 'none'; }, 5000);
        }

        // Update 2FA toggle + callouts + test area
        if (state?.twoFactorEnabled !== undefined) {
            twoFactorToggle.checked = state.twoFactorEnabled;
            root.querySelector('#tfa-callout-on').style.display = state.twoFactorEnabled ? 'flex' : 'none';
            root.querySelector('#tfa-callout-off').style.display = state.twoFactorEnabled ? 'none' : 'flex';
            tfaTestArea.style.display = state.twoFactorEnabled ? 'flex' : 'none';
        }

        // Show 2FA test status
        if (state?.tfaTestStatus) {
            const statusEl = root.querySelector('#tfa-test-status');
            statusEl.style.display = 'block';
            statusEl.className = `security-test-status ${state.tfaTestType || 'info'}`;
            statusEl.textContent = state.tfaTestStatus;
            setTimeout(() => { statusEl.style.display = 'none'; }, 6000);
        }

        // Update SMTP toggle + callouts + form
        if (state?.smtpEnabled !== undefined) {
            smtpToggle.checked = state.smtpEnabled;
            root.querySelector('#smtp-callout-on').style.display = state.smtpEnabled ? 'flex' : 'none';
            root.querySelector('#smtp-callout-off').style.display = state.smtpEnabled ? 'none' : 'flex';
            smtpFields.style.display = state.smtpEnabled ? 'flex' : 'none';
        }

        // Update SMTP credentials form
        if (state?.smtpSettings) {
            smtpUser.value = state.smtpSettings.smtp_user || '';
            smtpPass.value = state.smtpSettings.smtp_pass || '';
        }

        // Show SMTP status
        if (state?.smtpStatus) {
            const statusEl = root.querySelector('#smtp-status');
            statusEl.style.display = 'flex';
            statusEl.className = `smtp-status ${state.smtpStatusType || 'info'}`;
            statusEl.textContent = state.smtpStatus;
            setTimeout(() => { statusEl.style.display = 'none'; }, 5000);
        }

        // Update test notify toggle
        if (state?.showTestNotify !== undefined) {
            testNotifyToggle.checked = state.showTestNotify;
        }

        // Update export button state
        const exportBtn = root.querySelector('#btn-export');
        if (state?.exporting) {
            exportBtn.disabled = true;
            exportBtn.innerHTML = `<sl-spinner style="font-size:14px;--track-width:2px"></sl-spinner> <span>Đang xuất...</span>`;
        } else {
            exportBtn.disabled = false;
            exportBtn.innerHTML = '';
            exportBtn.appendChild(icon(icons.download, 16));
            const textSpan = document.createElement('span');
            textSpan.textContent = 'Xuất dữ liệu';
            exportBtn.appendChild(textSpan);
        }

        // Update import button state
        const importBtn = root.querySelector('#btn-import');
        if (state?.importing) {
            importBtn.disabled = true;
            importBtn.innerHTML = `<sl-spinner style="font-size:14px;--track-width:2px"></sl-spinner> <span>Đang nhập...</span>`;
        } else {
            importBtn.disabled = false;
            importBtn.innerHTML = '';
            importBtn.appendChild(icon(icons.upload, 16));
            const textSpan = document.createElement('span');
            textSpan.textContent = 'Nhập dữ liệu';
            importBtn.appendChild(textSpan);
        }

        // Status message
        const statusEl = root.querySelector('#settings-status');
        if (state?.statusMessage) {
            statusEl.style.display = 'flex';
            statusEl.className = `settings-status ${state.statusType || 'info'}`;
            statusEl.textContent = state.statusMessage;
            // Auto-hide after 5 seconds
            setTimeout(() => {
                statusEl.style.display = 'none';
            }, 5000);
        }
    }

    /**
     * Update push notification UI elements
     */
    function updatePushUI(status, subscribed) {
        const dot = root.querySelector('#push-status-dot');
        const text = root.querySelector('#push-status-text');
        const btn = root.querySelector('#btn-push-toggle');
        const toggleIcon = root.querySelector('#icon-push-toggle');
        const toggleText = root.querySelector('#push-toggle-text');

        // Clear existing icon
        if (toggleIcon) toggleIcon.innerHTML = '';

        switch (status) {
            case 'unsupported':
                dot.className = 'push-status-dot status-unsupported';
                text.textContent = 'Không hỗ trợ';
                btn.disabled = true;
                btn.style.display = 'none';
                break;
            case 'denied':
                dot.className = 'push-status-dot status-denied';
                text.textContent = 'Đã bị chặn';
                btn.disabled = true;
                toggleText.textContent = 'Đã bị chặn';
                break;
            case 'granted':
                if (subscribed) {
                    dot.className = 'push-status-dot status-active';
                    text.textContent = 'Đã bật';
                    btn.className = 'settings-btn settings-btn-outline';
                    if (toggleIcon) toggleIcon.appendChild(icon(icons.bellOff, 16));
                    toggleText.textContent = 'Tắt thông báo';
                } else {
                    dot.className = 'push-status-dot status-inactive';
                    text.textContent = 'Đã tắt';
                    btn.className = 'settings-btn settings-btn-primary';
                    if (toggleIcon) toggleIcon.appendChild(icon(icons.bellRing, 16));
                    toggleText.textContent = 'Bật thông báo';
                }
                btn.disabled = false;
                break;
            case 'default':
                dot.className = 'push-status-dot status-inactive';
                text.textContent = 'Chưa bật';
                btn.disabled = false;
                btn.className = 'settings-btn settings-btn-primary';
                if (toggleIcon) toggleIcon.appendChild(icon(icons.bellRing, 16));
                toggleText.textContent = 'Bật thông báo';
                break;
            default:
                dot.className = 'push-status-dot status-checking';
                text.textContent = 'Đang kiểm tra...';
                btn.disabled = true;
                break;
        }
    }

    /**
     * Update Telegram form with saved settings
     */
    function updateTelegramUI(settings) {
        telegramEnabled.checked = settings.enabled || false;
        telegramBotToken.value = settings.bot_token || '';
        telegramChatId.value = settings.chat_id || '';
        telegramFields.style.display = settings.enabled ? 'flex' : 'none';

        // Enable test button if both fields have values
        const hasToken = (settings.bot_token || '').length > 0;
        const hasChatId = (settings.chat_id || '').length > 0;
        btnTelegramTest.disabled = !(hasToken && hasChatId);
    }

    // Initial render
    update({ theme: getTheme() });

    return { root, update };
}
