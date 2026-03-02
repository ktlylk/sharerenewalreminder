/**
 * Renewal Form View — Add/Edit renewal modal (Shoelace Dialog)
 * Props: { onSubmit(formData), onCancel() }
 */
import { icon, icons } from '../icons.js';
import { todayISO } from '../lib/formatDate.js';

const SERVICE_TYPES = [
    { value: 'domain', label: 'Domain' },
    { value: 'hosting', label: 'Hosting' },
    { value: 'ssl', label: 'SSL' },
    { value: 'email', label: 'Email' },
    { value: 'other', label: 'Khác' },
];

export function createRenewalFormView(props) {
    const root = document.createElement('div');

    root.innerHTML = `
        <sl-dialog id="renewal-form-dialog" label="Thêm mới" style="--width: 520px">
            <div class="form-grid">
                <sl-input id="field-name" label="Tên" placeholder="example.com" required maxlength="200"></sl-input>
                
                <div class="form-row">
                    <sl-select id="field-type" label="Loại dịch vụ" value="domain" required>
                        ${SERVICE_TYPES.map(t => `<sl-option value="${t.value}">${t.label}</sl-option>`).join('')}
                    </sl-select>
                    <sl-input id="field-expiry" label="Ngày hết hạn" type="date" required></sl-input>
                </div>

                <div class="form-row">
                    <sl-input id="field-customer" label="Khách hàng" placeholder="Tên khách hàng" required maxlength="100"></sl-input>
                    <sl-input id="field-provider" label="Nhà cung cấp" placeholder="Nhà cung cấp" required maxlength="100"></sl-input>
                </div>

                <div class="form-row">
                    <sl-input id="field-cost" label="Chi phí (VND)" type="number" min="0" value="0" placeholder="0" required></sl-input>
                    <sl-input id="field-period" label="Thời hạn (tháng)" type="number" min="1" max="120" value="12" placeholder="12" required></sl-input>
                </div>

                <sl-input id="field-purchase" label="Ngày mua" type="date" required help-text="Ngày mua ban đầu (để tính số tuổi)"></sl-input>

                <sl-textarea id="field-notes" label="Ghi chú" placeholder="Ghi chú thêm..." rows="3" maxlength="500"></sl-textarea>
            </div>

            <div slot="footer" class="flex justify-end gap-2">
                <sl-button id="btn-cancel" variant="default">Hủy</sl-button>
                <sl-button id="btn-submit" variant="primary" loading>
                    <span class="flex items-center gap-2">
                        <span id="submit-icon"></span>
                        <span id="submit-label">Lưu</span>
                    </span>
                </sl-button>
            </div>
        </sl-dialog>
    `;

    const dialog = root.querySelector('#renewal-form-dialog');
    const submitBtn = root.querySelector('#btn-submit');
    const cancelBtn = root.querySelector('#btn-cancel');

    // Event handlers
    cancelBtn.addEventListener('click', () => {
        dialog.hide();
        props.onCancel?.();
    });

    dialog.addEventListener('sl-request-close', (e) => {
        // Allow close on overlay click
        if (e.detail.source === 'overlay' || e.detail.source === 'close-button') {
            props.onCancel?.();
        }
    });

    // Auto-calculate period in edit mode when dates change
    const calcPeriod = () => {
        const purchase = root.querySelector('#field-purchase').value;
        const expiry = root.querySelector('#field-expiry').value;
        const periodField = root.querySelector('#field-period');
        if (periodField.disabled && purchase && expiry) {
            const pDate = new Date(purchase);
            const eDate = new Date(expiry);
            const months = (eDate.getFullYear() - pDate.getFullYear()) * 12 + (eDate.getMonth() - pDate.getMonth());
            periodField.value = Math.max(0, months);
        }
    };
    root.querySelector('#field-purchase').addEventListener('sl-change', calcPeriod);
    root.querySelector('#field-expiry').addEventListener('sl-change', calcPeriod);

    submitBtn.addEventListener('click', () => {
        // Validate all required fields
        const fields = [
            { id: '#field-name', label: 'Tên' },
            { id: '#field-type', label: 'Loại dịch vụ' },
            { id: '#field-expiry', label: 'Ngày hết hạn' },
            { id: '#field-customer', label: 'Khách hàng' },
            { id: '#field-provider', label: 'Nhà cung cấp' },
            { id: '#field-cost', label: 'Chi phí' },
            { id: '#field-period', label: 'Thời hạn' },
            { id: '#field-purchase', label: 'Ngày mua' },
        ];

        for (const f of fields) {
            const el = root.querySelector(f.id);
            const val = el.value?.toString().trim();
            if (!val) {
                el.focus();
                return;
            }
        }

        const formData = {
            name: root.querySelector('#field-name').value.trim(),
            type: root.querySelector('#field-type').value,
            customer: root.querySelector('#field-customer').value.trim(),
            provider: root.querySelector('#field-provider').value.trim(),
            expiry_date: root.querySelector('#field-expiry').value,
            cost: parseInt(root.querySelector('#field-cost').value) || 0,
            renewal_period: parseInt(root.querySelector('#field-period').value) || 12,
            purchase_date: root.querySelector('#field-purchase').value,
            notes: root.querySelector('#field-notes').value?.trim() || null,
        };

        props.onSubmit(formData);
    });

    const update = (state) => {
        const { isEdit, formData, saving } = state;

        // Update dialog label
        dialog.label = isEdit ? 'Sửa thông tin' : 'Thêm mới';

        // Update submit button
        submitBtn.loading = saving || false;
        const submitLabel = root.querySelector('#submit-label');
        if (submitLabel) submitLabel.textContent = isEdit ? 'Cập nhật' : 'Thêm mới';

        const periodField = root.querySelector('#field-period');

        // Populate form fields
        if (formData) {
            root.querySelector('#field-name').value = formData.name || '';
            root.querySelector('#field-type').value = formData.type || 'domain';
            root.querySelector('#field-expiry').value = formData.expiry_date || '';
            root.querySelector('#field-customer').value = formData.customer || '';
            root.querySelector('#field-provider').value = formData.provider || '';
            root.querySelector('#field-cost').value = formData.cost || 0;
            root.querySelector('#field-purchase').value = formData.purchase_date || '';
            root.querySelector('#field-notes').value = formData.notes || '';

            // Edit mode: disable period and auto-calculate
            if (isEdit) {
                periodField.disabled = true;
                periodField.helpText = 'Tự động tính từ ngày mua → hết hạn';
                calcPeriod();
            } else {
                periodField.disabled = false;
                periodField.helpText = '';
            }
            periodField.value = formData.renewal_period || 12;
        } else {
            // Reset form for create
            root.querySelector('#field-name').value = '';
            root.querySelector('#field-type').value = 'domain';
            root.querySelector('#field-expiry').value = '';
            root.querySelector('#field-customer').value = '';
            root.querySelector('#field-provider').value = '';
            root.querySelector('#field-cost').value = 0;
            root.querySelector('#field-period').value = 12;
            root.querySelector('#field-purchase').value = '';
            root.querySelector('#field-notes').value = '';
            periodField.disabled = false;
            periodField.helpText = '';
        }

        // Show/hide dialog
        if (state.showForm) {
            dialog.show();
        } else {
            dialog.hide();
        }
    };

    return { root, update, dialog };
}
