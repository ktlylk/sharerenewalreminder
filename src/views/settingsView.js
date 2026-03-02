/**
 * Settings View — UI for app settings
 * Sections: Theme, Data (Export/Import), About
 * Props: { onThemeChange, onExport, onImportFile }
 */
import { icon, icons } from '../icons.js';
import { getTheme } from '../lib/theme.js';

export function createSettingsView(props) {
    const root = document.createElement('div');
    root.className = 'settings-page page-enter';

    root.innerHTML = `
        <div class="settings-container">
            <!-- Theme Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <span id="icon-palette"></span>
                    <h2 class="settings-section-title">Giao diện</h2>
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

            <!-- Data Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <span id="icon-data"></span>
                    <h2 class="settings-section-title">Dữ liệu</h2>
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

            <!-- About Section -->
            <div class="settings-section">
                <div class="settings-section-header">
                    <span id="icon-info"></span>
                    <h2 class="settings-section-title">Thông tin ứng dụng</h2>
                </div>
                <div class="settings-section-body">
                    <div class="about-grid">
                        <div class="about-item">
                            <span class="about-label">Ứng dụng</span>
                            <span class="about-value">Renewal Reminder</span>
                        </div>
                        <div class="about-item">
                            <span class="about-label">Phiên bản</span>
                            <span class="about-value">1.0.0</span>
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
        set('#icon-data', icons.hardDrive);
        set('#icon-download', icons.download, 16);
        set('#icon-upload', icons.upload, 16);
        set('#icon-info', icons.info);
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

    // Export button
    root.querySelector('#btn-export').addEventListener('click', () => {
        if (props.onExport) props.onExport();
    });

    // Import button + file input
    const fileInput = root.querySelector('#file-import');
    root.querySelector('#btn-import').addEventListener('click', () => {
        fileInput.click();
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

    // Initial render
    update({ theme: getTheme() });

    return { root, update };
}
