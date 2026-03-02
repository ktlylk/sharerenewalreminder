/**
 * History View — Timeline/table of renewal history
 * Props: { onBack() }
 */
import { icon, icons } from '../icons.js';
import { formatDate } from '../lib/formatDate.js';
import { formatVND } from '../lib/formatCurrency.js';

export function createHistoryView(props) {
    const root = document.createElement('div');
    root.className = 'page-enter';
    root.style.padding = '20px';
    root.style.maxWidth = '1200px';
    root.style.margin = '0 auto';

    // Header
    const header = document.createElement('div');
    header.className = 'page-header';
    header.innerHTML = `
        <div class="flex items-center gap-3">
            <sl-button id="btn-back" variant="default" size="small" circle>
                <span id="back-icon"></span>
            </sl-button>
            <div>
                <h1 class="page-title" style="font-size: 20px">Lịch sử gia hạn</h1>
                <p id="history-subtitle" style="color: var(--color-text-muted); font-size: 13px; margin-top: 2px"></p>
            </div>
        </div>
    `;
    root.appendChild(header);

    // Table container
    const tableContainer = document.createElement('div');
    tableContainer.style.cssText = 'overflow-x: auto; border-radius: 12px; border: 1px solid var(--color-border); background: var(--color-surface);';
    root.appendChild(tableContainer);

    // Back button event
    header.querySelector('#btn-back').addEventListener('click', () => props.onBack());
    requestAnimationFrame(() => {
        const backIcon = root.querySelector('#back-icon');
        if (backIcon) backIcon.appendChild(icon(icons.chevronLeft, 18));
    });

    const update = (state) => {
        const { history = [], renewal, loading } = state;

        // Update subtitle
        const subtitle = root.querySelector('#history-subtitle');
        if (subtitle && renewal) {
            subtitle.textContent = renewal.name;
        }

        if (loading) {
            tableContainer.innerHTML = `
                <div class="loading-state">
                    <sl-spinner style="font-size: 2rem; --track-color: var(--color-border); --indicator-color: var(--color-primary)"></sl-spinner>
                </div>
            `;
            return;
        }

        if (history.length === 0) {
            tableContainer.innerHTML = `
                <div class="empty-state" style="padding: 48px 24px">
                    <div class="empty-icon" style="width:60px;height:60px">
                        <span id="history-empty-icon"></span>
                    </div>
                    <div class="empty-title">Chưa có lịch sử</div>
                    <div class="empty-description">Lịch sử gia hạn sẽ hiển thị ở đây sau khi bạn thực hiện gia hạn.</div>
                </div>
            `;
            requestAnimationFrame(() => {
                const emptyIcon = tableContainer.querySelector('#history-empty-icon');
                if (emptyIcon) emptyIcon.appendChild(icon(icons.history, 28));
            });
            return;
        }

        tableContainer.innerHTML = `
            <table class="history-table">
                <thead>
                    <tr>
                        <th>Ngày gia hạn</th>
                        <th>Hạn cũ</th>
                        <th>Hạn mới</th>
                        <th>Chi phí</th>
                        <th>Thời hạn</th>
                        <th>Ghi chú</th>
                    </tr>
                </thead>
                <tbody>
                    ${history.map(h => `
                        <tr>
                            <td>${formatDate(h.renewed_date)}</td>
                            <td>${formatDate(h.old_expiry)}</td>
                            <td style="font-weight: 600">${formatDate(h.new_expiry)}</td>
                            <td>${formatVND(h.cost)}</td>
                            <td>${h.period_months} tháng</td>
                            <td style="color: var(--color-text-muted); max-width: 200px" class="truncate">${h.notes || '—'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    };

    return { root, update };
}
