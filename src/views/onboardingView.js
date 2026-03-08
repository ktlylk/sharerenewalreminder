/**
 * Onboarding View — First-login dialog asking user to seed sample data
 * Uses Lucide SVG icons (inline)
 * View Layer: DOM only, no business logic
 */

// ─── Lucide SVG Icons (inline) ──────────────────────

const ICON = {
    sprout: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>`,
    database: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>`,
    alertTriangle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
    loader: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>`,
    check: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
    x: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
};

// ─── View ────────────────────────────────────────────

/**
 * Create onboarding dialog
 * @param {Object} props
 * @param {() => Promise<void>} props.onSeed - Called when user wants to seed
 * @param {() => void} props.onSkip - Called when user skips
 */
export function createOnboardingView(props) {
    const backdrop = document.createElement('div');
    backdrop.className = 'onboarding-backdrop';
    backdrop.innerHTML = `
        <div class="onboarding-modal" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
            <button class="onboarding-close" id="onboarding-close" aria-label="Đóng">
                ${ICON.x}
            </button>

            <!-- Default state -->
            <div class="onboarding-content" id="onboarding-default">
                <div class="onboarding-icon">
                    ${ICON.sprout}
                </div>
                <h2 class="onboarding-title" id="onboarding-title">Chào mừng bạn!</h2>
                <p class="onboarding-desc">
                    Database hiện đang trống. Bạn có muốn tạo <strong>dữ liệu mẫu</strong> để trải nghiệm app?
                </p>

                <div class="onboarding-features">
                    <div class="onboarding-feature">
                        ${ICON.database}
                        <span>20 dịch vụ mẫu với đa dạng loại hình</span>
                    </div>
                    <div class="onboarding-feature">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/>
                        </svg>
                        <span>Lịch sử gia hạn nhiều năm</span>
                    </div>
                    <div class="onboarding-feature">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>
                        </svg>
                        <span>Dữ liệu phân bổ thực tế cho Analytics</span>
                    </div>
                </div>

                <div class="onboarding-warn">
                    ${ICON.alertTriangle}
                    <span>Thao tác này sẽ <strong>xoá toàn bộ dữ liệu hiện có</strong> và tạo mới.</span>
                </div>

                <div class="onboarding-actions">
                    <button class="onboarding-btn-primary" id="onboarding-seed">
                        ${ICON.sprout}
                        <span>Tạo dữ liệu mẫu</span>
                    </button>
                    <button class="onboarding-btn-outline" id="onboarding-skip">Bỏ qua</button>
                </div>
            </div>

            <!-- Loading state -->
            <div class="onboarding-content hidden" id="onboarding-loading">
                <div class="onboarding-icon onboarding-icon-spinning">
                    ${ICON.loader}
                </div>
                <h2 class="onboarding-title">Đang tạo dữ liệu...</h2>
                <p class="onboarding-progress-text" id="onboarding-progress-text">Chuẩn bị...</p>
                <div class="onboarding-progress-bar">
                    <div class="onboarding-progress-fill" id="onboarding-progress-fill"></div>
                </div>
            </div>

            <!-- Success state -->
            <div class="onboarding-content hidden" id="onboarding-success">
                <div class="onboarding-icon onboarding-icon-success">
                    ${ICON.check}
                </div>
                <h2 class="onboarding-title">Hoàn tất!</h2>
                <p class="onboarding-desc" id="onboarding-result-text">Đã tạo dữ liệu mẫu thành công.</p>
                <div class="onboarding-actions">
                    <button class="onboarding-btn-primary" id="onboarding-done">Bắt đầu sử dụng</button>
                </div>
            </div>
        </div>
    `;

    // ── Event Bindings ────────────────────

    requestAnimationFrame(() => {
        const seedBtn = backdrop.querySelector('#onboarding-seed');
        const skipBtn = backdrop.querySelector('#onboarding-skip');
        const closeBtn = backdrop.querySelector('#onboarding-close');
        const doneBtn = backdrop.querySelector('#onboarding-done');

        seedBtn?.addEventListener('click', async () => {
            showState('loading');
            closeBtn.style.display = 'none';
            try {
                await props.onSeed((progress) => {
                    updateProgress(progress.step, progress.percent);
                });
                showState('success');
            } catch (err) {
                const resultText = backdrop.querySelector('#onboarding-result-text');
                if (resultText) resultText.textContent = `Lỗi: ${err.message}`;
                showState('success');
            }
        });

        skipBtn?.addEventListener('click', () => {
            close();
            props.onSkip?.();
        });

        closeBtn?.addEventListener('click', () => {
            close();
            props.onSkip?.();
        });

        doneBtn?.addEventListener('click', () => {
            close();
        });
    });

    // ── State Management ────────────────────

    function showState(state) {
        backdrop.querySelector('#onboarding-default').classList.toggle('hidden', state !== 'default');
        backdrop.querySelector('#onboarding-loading').classList.toggle('hidden', state !== 'loading');
        backdrop.querySelector('#onboarding-success').classList.toggle('hidden', state !== 'success');
    }

    function updateProgress(stepText, percent) {
        const textEl = backdrop.querySelector('#onboarding-progress-text');
        const fillEl = backdrop.querySelector('#onboarding-progress-fill');
        if (textEl) textEl.textContent = stepText;
        if (fillEl) fillEl.style.width = `${percent}%`;
    }

    function close() {
        backdrop.classList.add('onboarding-closing');
        setTimeout(() => backdrop.remove(), 300);
    }

    function setResultText(text) {
        const el = backdrop.querySelector('#onboarding-result-text');
        if (el) el.textContent = text;
    }

    return {
        root: backdrop,
        setResultText,
    };
}
