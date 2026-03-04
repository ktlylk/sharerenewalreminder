/**
 * Account View — UI for account management
 * Sections: Profile info, Change Password (2-step), Change Email, Login History, Logout
 * Props: { onVerifyPassword, onChangePassword, onChangeEmail, onLogout }
 */
import { icon, icons } from '../icons.js';

export function createAccountView(props) {
    const root = document.createElement('div');
    root.className = 'settings-page page-enter';

    root.innerHTML = `
        <div class="settings-container">
            <!-- Profile Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <span id="icon-account-user"></span>
                    <h2 class="settings-section-title">Thông tin tài khoản</h2>
                </div>
                <div class="settings-section-body">
                    <div class="account-current-email" id="account-email-display">
                        Đang đăng nhập: <strong id="account-email">—</strong>
                    </div>
                </div>
            </div>

            <!-- Change Password Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-primary)">
                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <h2 class="settings-section-title">Đổi mật khẩu</h2>
                </div>
                <div class="settings-section-body">
                    <!-- Step 1: Verify current password -->
                    <div id="pw-step-verify" class="account-input-group">
                        <div class="login-password-wrapper">
                            <input type="password" id="current-password" class="login-input" placeholder="Nhập mật khẩu hiện tại" />
                            <button type="button" class="login-password-toggle" data-target="current-password" aria-label="Hiện mật khẩu">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                        </div>
                        <div id="password-msg" class="login-error" hidden></div>
                        <button class="account-submit-btn" id="btn-verify-password" disabled>Xác minh</button>
                    </div>

                    <!-- Step 2: Enter new password (hidden until verified) -->
                    <div id="pw-step-change" class="account-input-group" style="display:none">
                        <div class="login-success" style="margin-bottom:4px">
                            ✓ Mật khẩu hiện tại đã xác minh
                        </div>
                        <div class="login-password-wrapper">
                            <input type="password" id="new-password" class="login-input" placeholder="Mật khẩu mới (tối thiểu 6 ký tự)" minlength="6" />
                            <button type="button" class="login-password-toggle" data-target="new-password" aria-label="Hiện mật khẩu">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                        </div>
                        <div class="login-password-wrapper">
                            <input type="password" id="confirm-password" class="login-input" placeholder="Xác nhận mật khẩu mới" minlength="6" />
                            <button type="button" class="login-password-toggle" data-target="confirm-password" aria-label="Hiện mật khẩu">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                        </div>
                        <div id="password-change-msg" class="login-error" hidden></div>
                        <div id="password-success" class="login-success" hidden></div>
                        <button class="account-submit-btn" id="btn-change-password" disabled>Đổi mật khẩu</button>
                    </div>
                </div>
            </div>

            <!-- Change Email Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-primary)">
                        <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                    </svg>
                    <h2 class="settings-section-title">Đổi email</h2>
                </div>
                <div class="settings-section-body">
                    <p style="font-size: 13px; color: var(--color-text-muted); margin: 0 0 8px 0;">Link xác minh sẽ được gửi tới email mới trước khi thay đổi.</p>
                    <div class="account-input-group">
                        <input type="email" id="new-email" class="login-input" placeholder="Email mới" />
                    </div>
                    <div id="email-msg" class="login-error" hidden></div>
                    <div id="email-success" class="login-success" hidden></div>
                    <button class="account-submit-btn" id="btn-change-email" disabled>Gửi link xác minh</button>
                </div>
            </div>

            <!-- Login History Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <span id="icon-login-history"></span>
                    <h2 class="settings-section-title">Lịch sử đăng nhập</h2>
                </div>
                <div class="settings-section-body" id="login-history-container">
                    <div class="loading-state" style="padding: 24px">
                        <sl-spinner style="font-size: 1.5rem"></sl-spinner>
                    </div>
                </div>
            </div>

            <!-- Logout Section -->
            <div class="settings-section">
                <div class="settings-section-body" style="padding: 16px 20px;">
                    <button class="settings-btn settings-btn-outline" id="btn-logout" style="color: #EF4444; border-color: rgba(239,68,68,0.3);">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        <span>Đăng xuất</span>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Inject icons
    requestAnimationFrame(() => {
        const el = root.querySelector('#icon-account-user');
        if (el) el.appendChild(icon(icons.user, 20));
        const historyIcon = root.querySelector('#icon-login-history');
        if (historyIcon) historyIcon.appendChild(icon(icons.history, 20));
    });

    // Password toggle buttons
    root.querySelectorAll('.login-password-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = root.querySelector(`#${targetId}`);
            if (!input) return;
            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            btn.classList.toggle('active', !isPassword);
        });
    });

    // === Change Password — 2-step flow ===
    const pwStepVerify = root.querySelector('#pw-step-verify');
    const pwStepChange = root.querySelector('#pw-step-change');
    const currentPasswordInput = root.querySelector('#current-password');
    const btnVerifyPassword = root.querySelector('#btn-verify-password');
    const passwordMsg = root.querySelector('#password-msg');

    const newPasswordInput = root.querySelector('#new-password');
    const confirmPasswordInput = root.querySelector('#confirm-password');
    const btnChangePassword = root.querySelector('#btn-change-password');
    const passwordChangeMsg = root.querySelector('#password-change-msg');
    const passwordSuccess = root.querySelector('#password-success');

    // Step 1
    currentPasswordInput.addEventListener('input', () => {
        btnVerifyPassword.disabled = currentPasswordInput.value.length < 1;
    });

    btnVerifyPassword.addEventListener('click', async () => {
        passwordMsg.hidden = true;
        btnVerifyPassword.disabled = true;
        btnVerifyPassword.textContent = 'Đang xác minh...';

        if (props.onVerifyPassword) {
            const { error } = await props.onVerifyPassword(currentPasswordInput.value);
            if (error) {
                passwordMsg.textContent = error;
                passwordMsg.hidden = false;
                btnVerifyPassword.disabled = false;
                btnVerifyPassword.textContent = 'Xác minh';
            } else {
                pwStepVerify.style.display = 'none';
                pwStepChange.style.display = 'flex';
                newPasswordInput.focus();
            }
        }
    });

    // Step 2
    function validateNewPassword() {
        const pw = newPasswordInput.value;
        const confirm = confirmPasswordInput.value;
        btnChangePassword.disabled = !(pw.length >= 6 && confirm.length >= 6);
    }
    newPasswordInput.addEventListener('input', validateNewPassword);
    confirmPasswordInput.addEventListener('input', validateNewPassword);

    btnChangePassword.addEventListener('click', async () => {
        const pw = newPasswordInput.value;
        const confirm = confirmPasswordInput.value;

        if (pw !== confirm) {
            passwordChangeMsg.textContent = 'Mật khẩu xác nhận không khớp';
            passwordChangeMsg.hidden = false;
            return;
        }
        passwordChangeMsg.hidden = true;
        btnChangePassword.disabled = true;

        if (props.onChangePassword) {
            const { error } = await props.onChangePassword(currentPasswordInput.value, pw);
            if (error) {
                passwordChangeMsg.textContent = error;
                passwordChangeMsg.hidden = false;
            } else {
                passwordSuccess.textContent = 'Đổi mật khẩu thành công!';
                passwordSuccess.hidden = false;
                setTimeout(() => {
                    pwStepChange.style.display = 'none';
                    pwStepVerify.style.display = 'flex';
                    currentPasswordInput.value = '';
                    newPasswordInput.value = '';
                    confirmPasswordInput.value = '';
                    passwordSuccess.hidden = true;
                    btnVerifyPassword.textContent = 'Xác minh';
                    btnVerifyPassword.disabled = true;
                }, 3000);
            }
            btnChangePassword.disabled = false;
        }
    });

    // === Change Email ===
    const newEmailInput = root.querySelector('#new-email');
    const btnChangeEmail = root.querySelector('#btn-change-email');
    const emailMsg = root.querySelector('#email-msg');
    const emailSuccess = root.querySelector('#email-success');

    newEmailInput.addEventListener('input', () => {
        btnChangeEmail.disabled = !newEmailInput.value.includes('@');
    });

    btnChangeEmail.addEventListener('click', async () => {
        emailMsg.hidden = true;
        btnChangeEmail.disabled = true;

        if (props.onChangeEmail) {
            const { error, message } = await props.onChangeEmail(newEmailInput.value.trim());
            if (error) {
                emailMsg.textContent = error;
                emailMsg.hidden = false;
            } else {
                emailSuccess.textContent = message || 'Link xác minh đã được gửi tới email mới!';
                emailSuccess.hidden = false;
                newEmailInput.value = '';
                setTimeout(() => { emailSuccess.hidden = true; }, 8000);
            }
            btnChangeEmail.disabled = false;
        }
    });

    // === Logout ===
    root.querySelector('#btn-logout')?.addEventListener('click', () => {
        if (props.onLogout) props.onLogout();
    });

    // === Public: set user email ===
    function setUserEmail(email) {
        const el = root.querySelector('#account-email');
        if (el) el.textContent = email;
    }

    async function loadLoginHistory(accessToken) {
        const container = root.querySelector('#login-history-container');
        if (!container) return;
        try {
            const response = await fetch('/api/auth/login-log?limit=20', {
                headers: { 'Authorization': `Bearer ${accessToken}` },
            });
            const { data } = await response.json();
            renderLoginHistory(container, data || []);
        } catch {
            container.innerHTML = '<div style="text-align:center;padding:16px;color:var(--color-text-muted);font-size:13px">Không thể tải lịch sử đăng nhập</div>';
        }
    }

    return { root, setUserEmail, loadLoginHistory };
}

/**
 * Load and render login history into the container
 * Called from accountPage.js after view creation
 */
function renderLoginHistory(container, logs) {
    container.innerHTML = '';

    if (!logs || logs.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 24px; color: var(--color-text-muted); font-size: 13px">
                Chưa có lịch sử đăng nhập
            </div>
        `;
        return;
    }

    const list = document.createElement('div');
    list.className = 'login-history-list';

    logs.forEach(log => {
        const item = document.createElement('div');
        item.className = 'login-history-item';
        if (log.is_new_device) item.classList.add('new-device');

        const statusColor = log.status === 'success' ? 'var(--color-safe)' : 'var(--color-overdue)';
        const statusText = log.status === 'success' ? 'Thành công' : 'Thất bại';
        const statusIcon = log.status === 'success' ? '✓' : '✕';

        // Status dot
        const dot = document.createElement('div');
        dot.className = 'login-history-dot';
        dot.style.background = statusColor;
        dot.textContent = statusIcon;

        // Content
        const content = document.createElement('div');
        content.className = 'login-history-content';

        const topRow = document.createElement('div');
        topRow.className = 'login-history-top';

        const badge = document.createElement('span');
        badge.className = 'login-history-badge';
        badge.style.color = statusColor;
        badge.style.background = statusColor.replace(')', ', 0.1)');
        badge.textContent = statusText;

        if (log.is_new_device) {
            const newBadge = document.createElement('span');
            newBadge.className = 'login-history-badge';
            newBadge.style.color = '#F59E0B';
            newBadge.style.background = 'rgba(245,158,11,0.1)';
            newBadge.textContent = '⚠ Thiết bị mới';
            topRow.appendChild(newBadge);
        }

        topRow.appendChild(badge);

        const timeEl = document.createElement('span');
        timeEl.className = 'login-history-time';
        timeEl.textContent = formatTimeAgo(log.created_at);
        timeEl.title = new Date(log.created_at).toLocaleString('vi-VN');
        topRow.appendChild(timeEl);

        const meta = document.createElement('div');
        meta.className = 'login-history-meta';

        const parts = [];
        if (log.device_info) parts.push(log.device_info);
        if (log.ip_address && log.ip_address !== 'unknown') parts.push(`IP: ${log.ip_address}`);
        meta.textContent = parts.join(' • ');

        content.appendChild(topRow);
        content.appendChild(meta);

        item.appendChild(dot);
        item.appendChild(content);
        list.appendChild(item);
    });

    container.appendChild(list);
}

/**
 * Format timestamp as relative time (Vietnamese)
 */
function formatTimeAgo(dateStr) {
    const now = Date.now();
    const date = new Date(dateStr).getTime();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;

    return new Date(dateStr).toLocaleDateString('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
    });
}
