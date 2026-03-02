/**
 * Settings Page — Placeholder for Phase 4
 * Route: #/settings
 */
import { icon, icons } from '../icons.js';

export function createSettingsPage() {
    const root = document.createElement('div');
    root.className = 'page-enter';
    root.style.padding = '20px';
    root.style.maxWidth = '960px';
    root.style.margin = '0 auto';

    root.innerHTML = `
        <div class="page-header">
            <h1 class="page-title">Cài đặt</h1>
        </div>
        <div class="empty-state">
            <div class="empty-icon">
                <span id="settings-icon"></span>
            </div>
            <div class="empty-title">Cấu hình ứng dụng</div>
            <div class="empty-description">Tính năng này sẽ được triển khai ở Phase 4: Advanced Features</div>
        </div>
    `;

    requestAnimationFrame(() => {
        const iconEl = root.querySelector('#settings-icon');
        if (iconEl) iconEl.appendChild(icon(icons.settings, 36));
    });

    return { root };
}
