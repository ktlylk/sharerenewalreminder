/**
 * Account View — UI for account management
 * Sections: Profile info, Change Password (2-step), Change Email, Logout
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

    return { root, setUserEmail };
}
