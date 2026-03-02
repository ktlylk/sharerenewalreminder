/**
 * Renew Form View — Modal for renewing (gia hạn) a renewal
 * Props: { onSubmit(renewData), onCancel() }
 */
import { todayISO, addMonths, formatDate } from '../lib/formatDate.js';
import { formatVND } from '../lib/formatCurrency.js';

export function createRenewFormView(props) {
    const root = document.createElement('div');

    root.innerHTML = `
        <sl-dialog id="renew-dialog" label="Gia hạn" style="--width: 480px">
            <div class="form-grid">
                <div style="padding: 12px 16px; border-radius: 12px; background: var(--color-primary-soft); margin-bottom: 4px">
                    <div style="font-size: 13px; color: var(--color-text-muted)">Đang gia hạn</div>
                    <div id="renew-item-name" style="font-weight: 600; font-size: 16px; margin-top: 2px">—</div>
                    <div id="renew-current-expiry" style="font-size: 13px; color: var(--color-text-muted); margin-top: 4px">Hạn hiện tại: —</div>
                </div>

                <sl-input id="renew-date" label="Ngày gia hạn" type="date" required></sl-input>

                <div class="form-row">
                    <sl-input id="renew-cost" label="Chi phí lần này (VND)" type="number" min="0" placeholder="0"></sl-input>
                    <sl-input id="renew-period" label="Số tháng" type="number" min="1" max="120" value="12" placeholder="12"></sl-input>
                </div>

                <div style="padding: 10px 16px; border-radius: 10px; background: var(--color-surface-hover); font-size: 14px">
                    <span style="color: var(--color-text-muted)">Ngày hết hạn mới: </span>
                    <strong id="renew-new-expiry">—</strong>
                </div>

                <sl-textarea id="renew-notes" label="Ghi chú" placeholder="Ghi chú gia hạn..." rows="2" maxlength="500"></sl-textarea>
            </div>

            <div slot="footer" class="flex justify-end gap-2">
                <sl-button id="renew-cancel" variant="default">Hủy</sl-button>
                <sl-button id="renew-submit" variant="success">
                    <span class="flex items-center gap-2">Gia hạn</span>
                </sl-button>
            </div>
        </sl-dialog>
    `;

    const dialog = root.querySelector('#renew-dialog');
    const submitBtn = root.querySelector('#renew-submit');

    // Auto-calculate new expiry
    function calcNewExpiry() {
        const currentExpiry = root.querySelector('#renew-date').getAttribute('data-current-expiry');
        const months = parseInt(root.querySelector('#renew-period').value) || 12;
        if (currentExpiry) {
            const newDate = addMonths(currentExpiry, months);
            root.querySelector('#renew-new-expiry').textContent = formatDate(newDate);
            root.querySelector('#renew-new-expiry').setAttribute('data-value', newDate);
        }
    }

    root.querySelector('#renew-period').addEventListener('sl-input', calcNewExpiry);

    // Cancel
    root.querySelector('#renew-cancel').addEventListener('click', () => {
        dialog.hide();
        props.onCancel?.();
    });

    dialog.addEventListener('sl-request-close', (e) => {
        if (e.detail.source === 'overlay' || e.detail.source === 'close-button') {
            props.onCancel?.();
        }
    });

    // Submit
    submitBtn.addEventListener('click', () => {
        const renewDate = root.querySelector('#renew-date').value;
        if (!renewDate) {
            root.querySelector('#renew-date').focus();
            return;
        }

        const renewData = {
            renewed_date: renewDate,
            cost: parseInt(root.querySelector('#renew-cost').value) || 0,
            period_months: parseInt(root.querySelector('#renew-period').value) || 12,
            notes: root.querySelector('#renew-notes').value?.trim() || null,
            new_expiry: root.querySelector('#renew-new-expiry').getAttribute('data-value'),
        };

        props.onSubmit(renewData);
    });

    const update = (state) => {
        const { renewal, saving, showRenew } = state;

        submitBtn.loading = saving || false;

        if (renewal) {
            root.querySelector('#renew-item-name').textContent = renewal.name;
            root.querySelector('#renew-current-expiry').textContent = `Hạn hiện tại: ${formatDate(renewal.expiry_date)}`;
            root.querySelector('#renew-date').value = todayISO();
            root.querySelector('#renew-date').setAttribute('data-current-expiry', renewal.expiry_date);
            root.querySelector('#renew-cost').value = renewal.cost || 0;
            root.querySelector('#renew-period').value = renewal.renewal_period || 12;
            root.querySelector('#renew-notes').value = '';
            calcNewExpiry();
        }

        if (showRenew) {
            dialog.show();
        } else {
            dialog.hide();
        }
    };

    return { root, update, dialog };
}
