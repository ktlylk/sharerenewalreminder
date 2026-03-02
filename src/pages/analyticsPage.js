/**
 * Analytics Page — Placeholder for Phase 4
 * Route: #/analytics
 */
import { icon, icons } from '../icons.js';

export function createAnalyticsPage() {
    const root = document.createElement('div');
    root.className = 'page-enter';
    root.style.padding = '20px';
    root.style.maxWidth = '960px';
    root.style.margin = '0 auto';

    root.innerHTML = `
        <div class="page-header">
            <h1 class="page-title">Analytics</h1>
        </div>
        <div class="empty-state">
            <div class="empty-icon">
                <span id="analytics-icon"></span>
            </div>
            <div class="empty-title">Thống kê chi phí</div>
            <div class="empty-description">Tính năng này sẽ được triển khai ở Phase 4: Advanced Features</div>
        </div>
    `;

    requestAnimationFrame(() => {
        const iconEl = root.querySelector('#analytics-icon');
        if (iconEl) iconEl.appendChild(icon(icons.chart, 36));
    });

    return { root };
}
