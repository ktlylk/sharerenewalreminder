/**
 * Login View — Two-step login form UI
 * Step 1: Email + Password
 * Step 2: OTP verification (6-digit code from email)
 * 
 * View Layer: DOM only, no business logic
 */

export function createLoginView(props) {
    const root = document.createElement('div');
    root.className = 'login-container';

    let currentStep = props.initialStep || 'credentials';
    let pendingEmail = props.pendingEmail || '';

    // Build the initial view
    root.innerHTML = buildLoginHTML();

    // Bind events after DOM ready
    requestAnimationFrame(() => bindEvents());

    // ============================================
    // Build HTML
    // ============================================
    function buildLoginHTML() {
        return `
            <div class="login-card">
                <div class="login-header">
                    <div class="login-logo">
                        <img src="/icons/icon-192.png" alt="Renewal Reminder" class="login-logo-img" />
                    </div>
                    <h1 class="login-title">Renewal Reminder</h1>
                    <p class="login-subtitle" id="login-subtitle">Đăng nhập để quản lý gia hạn</p>
                </div>

                <!-- Step 1: Credentials -->
                <form id="login-form" class="login-form ${currentStep !== 'credentials' ? 'hidden' : ''}">
                    <div class="login-field">
                        <label for="login-email" class="login-label">Email</label>
                        <input 
                            type="email" 
                            id="login-email" 
                            name="email" 
                            class="login-input"
                            placeholder="admin@example.com" 
                            required 
                            autocomplete="email"
                            autofocus
                        />
                    </div>
                    <div class="login-field">
                        <label for="login-password" class="login-label">Mật khẩu</label>
                        <div class="login-password-wrapper">
                            <input 
                                type="password" 
                                id="login-password" 
                                name="password" 
                                class="login-input"
                                placeholder="••••••••" 
                                required 
                                autocomplete="current-password"
                                minlength="6"
                            />
                            <button type="button" class="login-password-toggle" id="password-toggle" aria-label="Hiện mật khẩu">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div id="login-error" class="login-error" hidden></div>
                    <div id="login-success" class="login-success" hidden></div>
                    <button type="submit" class="login-btn" id="login-submit">
                        <span class="login-btn-text">Đăng nhập</span>
                        <span class="login-spinner hidden" id="login-spinner"></span>
                    </button>
                </form>

                <!-- Step 2: OTP Verification -->
                <form id="otp-form" class="login-form ${currentStep !== 'otp' ? 'hidden' : ''}">
                    <div class="otp-info">
                        <div class="otp-icon">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                            </svg>
                        </div>
                        <p class="otp-description">
                            Mã xác minh đã được gửi tới<br/>
                            <strong id="otp-email">${pendingEmail}</strong>
                        </p>
                    </div>
                    <div class="login-field">
                        <label for="otp-input" class="login-label">Mã OTP (8 số)</label>
                        <input 
                            type="text" 
                            id="otp-input" 
                            name="otp" 
                            class="login-input otp-input"
                            placeholder="00000000" 
                            required 
                            maxlength="8" 
                            pattern="[0-9]{6,8}"
                            inputmode="numeric"
                            autocomplete="one-time-code"
                        />
                    </div>
                    <div id="otp-error" class="login-error" hidden></div>
                    <div id="otp-success" class="login-success" hidden></div>
                    <button type="submit" class="login-btn" id="otp-submit">
                        <span class="login-btn-text">Xác minh</span>
                        <span class="login-spinner hidden" id="otp-spinner"></span>
                    </button>
                    <div class="otp-actions">
                        <button type="button" class="otp-resend-btn" id="otp-resend">Gửi lại mã</button>
                        <span class="otp-timer" id="otp-timer"></span>
                    </div>
                    <button type="button" class="login-back-btn" id="otp-back">
                        ← Quay lại đăng nhập
                    </button>
                </form>
            </div>

            <!-- Help link -->
            <div class="login-help-row">
                <button type="button" class="login-help-link" id="login-help-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                        <path d="M12 17h.01"></path>
                    </svg>
                    Chưa có tài khoản? Xem hướng dẫn
                </button>
            </div>

            <div class="login-footer">
                <p>© ${new Date().getFullYear()} Renewal Reminder</p>
            </div>

            <!-- Account guide modal -->
            <div class="login-guide-backdrop hidden" id="login-guide-backdrop">
                <div class="login-guide-modal" role="dialog" aria-modal="true" aria-labelledby="guide-title">
                    <button class="login-guide-close" id="login-guide-close" aria-label="Đóng">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>

                    <div class="login-guide-header">
                        <div class="login-guide-icon">🔑</div>
                        <h2 class="login-guide-title" id="guide-title">Tạo tài khoản đăng nhập</h2>
                        <p class="login-guide-desc">App sử dụng <strong>Supabase Auth</strong> — tài khoản được tạo thủ công trên Supabase Dashboard.</p>
                    </div>

                    <ol class="login-guide-steps">
                        <li>
                            <span class="guide-step-num">1</span>
                            <div class="guide-step-body">
                                Vào <a href="https://supabase.com/dashboard" target="_blank" rel="noopener">supabase.com/dashboard</a> → chọn Project của bạn.
                            </div>
                        </li>
                        <li>
                            <span class="guide-step-num">2</span>
                            <div class="guide-step-body">
                                Mở <strong>SQL Editor</strong> (biểu tượng <code>&gt;_</code> ở menu trái) → bấm <strong>New Query</strong>.
                            </div>
                        </li>
                        <li>
                            <span class="guide-step-num">3</span>
                            <div class="guide-step-body">
                                Copy toàn bộ nội dung file <code>supabase/schema.sql</code> → paste vào editor → nhấn <strong>Run</strong> để khởi tạo Database.
                            </div>
                        </li>
                        <li>
                            <span class="guide-step-num">4</span>
                            <div class="guide-step-body">
                                Mở menu <strong>Authentication</strong> ở thanh bên trái → chọn <strong>Users</strong>.
                            </div>
                        </li>
                        <li>
                            <span class="guide-step-num">5</span>
                            <div class="guide-step-body">
                                Bấm <strong>Add user</strong> → <strong>Create new user</strong>.
                            </div>
                        </li>
                        <li>
                            <span class="guide-step-num">6</span>
                            <div class="guide-step-body">
                                Nhập <strong>Email</strong> và <strong>Password</strong> → bấm <strong>Create user</strong>.
                            </div>
                        </li>
                        <li>
                            <span class="guide-step-num">7</span>
                            <div class="guide-step-body">
                                Dùng email/password vừa tạo để đăng nhập vào app này.
                            </div>
                        </li>
                    </ol>

                    <div class="login-guide-note">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        <div>
                            <strong>Bước 2-3 bắt buộc</strong> nếu đây là project mới. Nếu database đã được khởi tạo, bạn có thể bỏ qua.
                            <br/>App chỉ hỗ trợ <strong>1 user duy nhất</strong>. Nếu tạo nhiều user, tất cả sẽ truy cập chung dữ liệu.
                        </div>
                    </div>

                    <a href="/docs/USER_GUIDE.html#s4" target="_blank" rel="noopener" class="login-guide-full-doc">
                        Xem tài liệu đầy đủ →
                    </a>
                </div>
            </div>
        `;
    }

    // ============================================
    // Event Binding
    // ============================================
    function bindEvents() {
        // Step 1: Login form
        const loginForm = root.querySelector('#login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = root.querySelector('#login-email').value.trim();
                const password = root.querySelector('#login-password').value;
                if (email && password) {
                    props.onLogin({ email, password });
                }
            });
        }

        // Password toggle
        const toggleBtn = root.querySelector('#password-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const input = root.querySelector('#login-password');
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                toggleBtn.classList.toggle('active', !isPassword);
            });
        }

        // Step 2: OTP form
        const otpForm = root.querySelector('#otp-form');
        if (otpForm) {
            otpForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const otp = root.querySelector('#otp-input').value.trim();
                if (otp && otp.length >= 6) {
                    props.onVerifyOtp({ otp });
                }
            });
        }

        // OTP input — auto-format (only digits)
        const otpInput = root.querySelector('#otp-input');
        if (otpInput) {
            otpInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').slice(0, 8);
            });
        }

        // Resend OTP
        const resendBtn = root.querySelector('#otp-resend');
        if (resendBtn) {
            resendBtn.addEventListener('click', () => {
                props.onResendOtp();
                startResendTimer();
            });
        }

        // Back to credentials
        const backBtn = root.querySelector('#otp-back');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                currentStep = 'credentials';
                root.querySelector('#login-form').classList.remove('hidden');
                root.querySelector('#otp-form').classList.add('hidden');
                root.querySelector('#login-subtitle').textContent = 'Đăng nhập để quản lý gia hạn';
                clearMessages();
            });
        }

        // If starting on OTP step, start timer
        if (currentStep === 'otp') {
            startResendTimer();
        }

        // ── Help / Account-guide modal ──────────
        const helpBtn = root.querySelector('#login-help-btn');
        const backdrop = root.querySelector('#login-guide-backdrop');
        const closeBtn = root.querySelector('#login-guide-close');

        function openGuide() {
            backdrop?.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
        function closeGuide() {
            backdrop?.classList.add('hidden');
            document.body.style.overflow = '';
        }

        helpBtn?.addEventListener('click', openGuide);
        closeBtn?.addEventListener('click', closeGuide);
        backdrop?.addEventListener('click', (e) => {
            if (e.target === backdrop) closeGuide();
        });
        document.addEventListener('keydown', function onEsc(e) {
            if (e.key === 'Escape') { closeGuide(); }
        });
    }

    // ============================================
    // Resend Timer (60s cooldown)
    // ============================================
    let timerInterval = null;

    function startResendTimer() {
        const resendBtn = root.querySelector('#otp-resend');
        const timerEl = root.querySelector('#otp-timer');
        if (!resendBtn || !timerEl) return;

        resendBtn.disabled = true;
        resendBtn.classList.add('disabled');

        let seconds = 60;
        timerEl.textContent = `(${seconds}s)`;

        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            seconds--;
            timerEl.textContent = `(${seconds}s)`;

            if (seconds <= 0) {
                clearInterval(timerInterval);
                resendBtn.disabled = false;
                resendBtn.classList.remove('disabled');
                timerEl.textContent = '';
            }
        }, 1000);
    }

    // ============================================
    // Public API
    // ============================================
    function showError(message) {
        const errorEl = root.querySelector(currentStep === 'otp' ? '#otp-error' : '#login-error');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.hidden = false;
            // Auto-hide after 5s
            setTimeout(() => { errorEl.hidden = true; }, 5000);
        }
        // Clear success
        const successEl = root.querySelector(currentStep === 'otp' ? '#otp-success' : '#login-success');
        if (successEl) successEl.hidden = true;
    }

    function showSuccess(message) {
        const successEl = root.querySelector(currentStep === 'otp' ? '#otp-success' : '#login-success');
        if (successEl) {
            successEl.textContent = message;
            successEl.hidden = false;
            setTimeout(() => { successEl.hidden = true; }, 5000);
        }
    }

    function clearMessages() {
        root.querySelectorAll('.login-error, .login-success').forEach(el => { el.hidden = true; });
    }

    function setLoading(loading) {
        const submitBtn = root.querySelector(currentStep === 'otp' ? '#otp-submit' : '#login-submit');
        const spinner = root.querySelector(currentStep === 'otp' ? '#otp-spinner' : '#login-spinner');
        const btnText = submitBtn?.querySelector('.login-btn-text');

        if (submitBtn) submitBtn.disabled = loading;
        if (spinner) spinner.classList.toggle('hidden', !loading);
        if (btnText) btnText.style.opacity = loading ? '0.5' : '1';
    }

    function showOtpStep(email) {
        currentStep = 'otp';
        pendingEmail = email;

        root.querySelector('#login-form').classList.add('hidden');
        root.querySelector('#otp-form').classList.remove('hidden');
        root.querySelector('#login-subtitle').textContent = 'Xác minh hai bước (2FA)';
        root.querySelector('#otp-email').textContent = email;
        clearMessages();

        // Focus OTP input
        requestAnimationFrame(() => {
            root.querySelector('#otp-input')?.focus();
        });

        startResendTimer();
    }

    return {
        root,
        showError,
        showSuccess,
        setLoading,
        showOtpStep,
    };
}
