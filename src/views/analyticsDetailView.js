/**
 * Analytics Detail View — Shows services for a specific customer or provider
 * Displays: back button, header, stat cards, service list as cards
 */
import { icon, icons, typeIcons } from '../icons.js';
import { formatVND, formatVNDCompact } from '../lib/formatCurrency.js';
import { getReminderLevel } from '../reminder.js';
import { navigate } from '../lib/router.js';

const TYPE_LABELS = { domain: 'Domain', hosting: 'Hosting', ssl: 'SSL', email: 'Email', storage: 'Lưu trữ', other: 'Khác' };
const TYPE_COLORS = {
    domain: { bg: 'rgba(99,102,241,0.1)', color: '#6366F1' },
    hosting: { bg: 'rgba(16,185,129,0.1)', color: '#10B981' },
    ssl: { bg: 'rgba(245,158,11,0.1)', color: '#F59E0B' },
    email: { bg: 'rgba(239,68,68,0.1)', color: '#EF4444' },
    storage: { bg: 'rgba(6,182,212,0.1)', color: '#06B6D4' },
    other: { bg: 'rgba(107,114,128,0.1)', color: '#6B7280' },
};

export function createAnalyticsDetailView() {
    const root = document.createElement('div');
    root.className = 'analytics-detail-page page-enter';

    const update = (state) => {
        const { type, name, services, loading } = state;
        root.innerHTML = '';

        // Back button
        const backBtn = document.createElement('button');
        backBtn.className = 'detail-back-btn';
        backBtn.innerHTML = `← Quay lại Analytics`;
        backBtn.addEventListener('click', () => {
            navigate('/analytics');
        });
        root.appendChild(backBtn);

        if (loading) {
            root.innerHTML += `<div class="analytics-cards"><div class="analytics-stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div></div>`;
            return;
        }

        if (!services || services.length === 0) {
            root.innerHTML += `<div class="empty-state"><div class="empty-title">Không tìm thấy dịch vụ</div><div class="empty-description">Không có dịch vụ nào cho ${type === 'customer' ? 'khách hàng' : 'nhà cung cấp'} "${name}"</div></div>`;
            return;
        }

        // Header
        const header = document.createElement('div');
        header.className = 'detail-header';
        const isCustomer = type === 'customer';
        const avatarBg = isCustomer ? 'rgba(99,102,241,0.1)' : 'rgba(245,158,11,0.1)';
        const avatarIconName = isCustomer ? 'user' : 'server';
        const avatarColor = isCustomer ? '#6366F1' : '#F59E0B';
        const label = isCustomer ? 'Khách hàng' : 'Nhà cung cấp';
        header.innerHTML = `
            <div class="detail-avatar" style="background:${avatarBg};color:${avatarColor}" id="detail-avatar-slot"></div>
            <div class="detail-info">
                <h1>${name}</h1>
                <p>${label} · ${services.length} dịch vụ</p>
            </div>
        `;
        root.appendChild(header);

        requestAnimationFrame(() => {
            const avatarSlot = root.querySelector('#detail-avatar-slot');
            if (avatarSlot && icons[avatarIconName]) {
                avatarSlot.appendChild(icon(icons[avatarIconName], 28));
            }
        });

        // Stat cards
        const totalCost = services.reduce((s, r) => s + (r.cost || 0), 0);
        const avgMonthly = services.reduce((s, r) => s + (r.cost || 0) / (r.renewal_period || 12), 0);

        const stats = document.createElement('div');
        stats.className = 'detail-stats';
        stats.innerHTML = `
            <div class="detail-stat-card">
                <div class="detail-stat-label">Tổng chi phí</div>
                <div class="detail-stat-value" style="color:var(--color-primary)">${formatVND(totalCost)}</div>
            </div>
            <div class="detail-stat-card">
                <div class="detail-stat-label">Chi phí / tháng</div>
                <div class="detail-stat-value" style="color:#F59E0B">${formatVNDCompact(Math.round(avgMonthly))}</div>
            </div>
            <div class="detail-stat-card">
                <div class="detail-stat-label">Số dịch vụ</div>
                <div class="detail-stat-value" style="color:#10B981">${services.length}</div>
            </div>
        `;
        root.appendChild(stats);

        // Service list title
        const title = document.createElement('div');
        title.className = 'detail-services-title';
        title.textContent = 'Danh sách dịch vụ';
        root.appendChild(title);

        // Service cards
        services.forEach((svc, index) => {
            const typeKey = svc.type || 'other';
            const iconDef = typeIcons[typeKey] || icons.package;
            const typeLabel = TYPE_LABELS[typeKey] || typeKey;
            const typeColor = TYPE_COLORS[typeKey] || TYPE_COLORS.other;

            const level = getReminderLevel(svc.expiry_date);
            let statusHTML = '';
            if (level.key === 'expired') {
                statusHTML = `<span class="service-status-badge" style="background:rgba(239,68,68,0.1);color:#EF4444">Quá hạn</span>`;
            } else if (level.key === 'critical' || level.key === 'warning') {
                statusHTML = `<span class="service-status-badge" style="background:rgba(245,158,11,0.1);color:#F59E0B">Sắp hết hạn</span>`;
            } else {
                statusHTML = `<span class="service-status-badge" style="background:rgba(16,185,129,0.1);color:#10B981">An toàn</span>`;
            }

            const daysLeft = Math.ceil((new Date(svc.expiry_date) - new Date()) / 86400000);
            const daysText = daysLeft < 0 ? `Quá hạn ${Math.abs(daysLeft)} ngày` : `Còn ${daysLeft} ngày`;
            const expiryFormatted = new Date(svc.expiry_date).toLocaleDateString('vi-VN');

            const card = document.createElement('div');
            card.className = 'service-card';
            card.innerHTML = `
                <div class="service-type-icon" style="background:${typeColor.bg};color:${typeColor.color}" id="svc-icon-${index}">
                </div>
                <div class="service-card-body">
                    <div class="service-card-name">${svc.name}</div>
                    <div class="service-card-meta">
                        <span>${typeLabel}</span>
                        <span>·</span>
                        <span>Hạn: ${expiryFormatted}</span>
                        <span>·</span>
                        <span>${daysText}</span>
                        ${statusHTML}
                    </div>
                </div>
                <div class="service-card-cost">${formatVND(svc.cost || 0)}</div>
            `;

            // Click to navigate to detail
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                navigate(`/renewal/${svc.id}`);
            });

            root.appendChild(card);

            requestAnimationFrame(() => {
                const iconSlot = card.querySelector(`#svc-icon-${index}`);
                if (iconSlot && iconDef) {
                    iconSlot.appendChild(icon(iconDef, 22));
                }
            });
        });
    };

    return { root, update };
}
