/**
 * Analytics View — Enhanced analytics dashboard
 * Features: Stat cards (animated counters), Chart.js (doughnut, bar, line),
 * Provider table, Customer table (top 5 + collapse), YoY badges, Ranking badges
 */
import { icon, icons } from '../icons.js';
import { formatVND, formatVNDCompact } from '../lib/formatCurrency.js';
import { navigate } from '../lib/router.js';
import {
    Chart, BarController, DoughnutController, LineController,
    ArcElement, BarElement, LineElement, PointElement,
    CategoryScale, LinearScale, Tooltip, Legend, Filler
} from 'chart.js';

// Register Chart.js components (tree-shaken)
Chart.register(
    BarController, DoughnutController, LineController,
    ArcElement, BarElement, LineElement, PointElement,
    CategoryScale, LinearScale, Tooltip, Legend, Filler
);

const CHART_COLORS = ['#6366F1', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#EC4899'];
const TYPE_LABELS = { domain: 'Domain', hosting: 'Hosting', ssl: 'SSL', email: 'Email', storage: 'Storage', other: 'Khác' };

export function createAnalyticsView() {
    const root = document.createElement('div');
    root.className = 'analytics-page page-enter';

    let barChart = null, doughnutChart = null, lineChart = null;

    const update = (state) => {
        root.innerHTML = '';
        const { loading, costByCustomer, costByType, costByYear, costByProvider,
            monthlyTrend, ytdComparison, monthlyCost, yearlyCost, totalCost, upcomingCost, upcomingCount
        } = state;

        // Page header with time filter
        const header = document.createElement('div');
        header.className = 'page-header';
        header.innerHTML = `
            <div>
                <h1 class="page-title">Analytics</h1>
                <p class="page-subtitle">Thống kê chi phí gia hạn</p>
            </div>
            <sl-select id="analytics-time-filter" value="${state.timeFilter || 'all'}" size="medium" style="min-width:160px">
                <sl-option value="all">Tất cả thời gian</sl-option>
                <sl-option value="1_month">1 tháng qua</sl-option>
                <sl-option value="3_months">3 tháng qua</sl-option>
                <sl-option value="6_months">6 tháng qua</sl-option>
                <sl-option value="12_months">12 tháng qua</sl-option>
                <sl-option value="this_year">Năm nay</sl-option>
                <sl-option value="custom">Tuỳ chỉnh</sl-option>
            </sl-select>
        `;
        root.appendChild(header);

        // Custom date range row for analytics
        const customDateRow = document.createElement('div');
        customDateRow.className = 'custom-date-row';
        customDateRow.style.display = (state.timeFilter === 'custom') ? 'flex' : 'none';
        customDateRow.innerHTML = `
            <label style="font-size:13px;color:var(--color-text-muted)">Từ</label>
            <input type="date" id="analytics-custom-from" class="custom-date-input" />
            <label style="font-size:13px;color:var(--color-text-muted)">Đến</label>
            <input type="date" id="analytics-custom-to" class="custom-date-input" />
        `;
        root.appendChild(customDateRow);

        // Wire time filter change
        requestAnimationFrame(() => {
            const tf = root.querySelector('#analytics-time-filter');
            if (tf) {
                tf.addEventListener('sl-change', (e) => {
                    const val = e.target.value;
                    customDateRow.style.display = val === 'custom' ? 'flex' : 'none';
                    if (state.onTimeFilterChange) state.onTimeFilterChange(val);
                });
            }
            // Wire custom date inputs
            const fromInput = root.querySelector('#analytics-custom-from');
            const toInput = root.querySelector('#analytics-custom-to');
            if (fromInput && toInput && state.onCustomDateChange) {
                fromInput.addEventListener('change', () => {
                    state.onCustomDateChange(fromInput.value, toInput.value);
                });
                toInput.addEventListener('change', () => {
                    state.onCustomDateChange(fromInput.value, toInput.value);
                });
            }
        });

        if (loading) { root.appendChild(createSkeleton()); return; }

        // === STAT CARDS (4 cards with animated counters) ===
        const cards = document.createElement('div');
        cards.className = 'analytics-cards';
        const cardData = [
            { label: 'Chi phí / tháng', value: monthlyCost, color: 'var(--color-primary)', bg: 'rgba(99,102,241,0.1)', iconName: 'calendar' },
            { label: 'Chi phí / năm', value: yearlyCost, color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', iconName: 'chart' },
            { label: 'Tổng đang quản lý', value: totalCost, color: '#10B981', bg: 'rgba(16,185,129,0.1)', iconName: 'dollar', full: true },
            { label: `Sắp tới (30 ngày · ${upcomingCount})`, value: upcomingCost, color: '#EF4444', bg: 'rgba(239,68,68,0.1)', iconName: 'alert' },
        ];
        cardData.forEach(cd => {
            const card = document.createElement('div');
            card.className = 'analytics-stat-card';
            card.innerHTML = `
                <div class="analytics-stat-icon" style="background:${cd.bg}">
                    <span class="stat-icon-slot"></span>
                </div>
                <div class="analytics-stat-info">
                    <div class="analytics-stat-label">${cd.label}</div>
                    <div class="analytics-stat-value" style="color:${cd.color}" data-target="${cd.value}" data-full="${cd.full || false}">0 ₫</div>
                </div>
            `;
            cards.appendChild(card);
        });
        root.appendChild(cards);

        // Inject icons + animate counters
        requestAnimationFrame(() => {
            const slots = root.querySelectorAll('.stat-icon-slot');
            const iconNames = ['calendar', 'chart', 'dollar', 'alert'];
            slots.forEach((slot, i) => { if (icons[iconNames[i]]) slot.appendChild(icon(icons[iconNames[i]], 22)); });

            // Animated counters
            root.querySelectorAll('.analytics-stat-value[data-target]').forEach(el => {
                const target = parseInt(el.dataset.target) || 0;
                const useFull = el.dataset.full === 'true';
                animateCounter(el, target, useFull);
            });
        });

        // === CHARTS ROW 1 (2 charts: doughnut + bar) ===
        const chartsRow = document.createElement('div');
        chartsRow.className = 'analytics-charts-row two-col';

        // Doughnut
        const doughnutSection = createSection('Phân bổ theo loại', 'package');
        const doughnutCanvas = document.createElement('canvas');
        doughnutCanvas.style.height = '260px'; // Changed from maxHeight
        doughnutCanvas.style.maxHeight = '260px';
        doughnutSection.querySelector('.analytics-section-body').appendChild(doughnutCanvas);
        chartsRow.appendChild(doughnutSection);

        // Bar: By Year
        const barSection = createSection('Chi phí theo năm', 'chart');
        const barCanvas = document.createElement('canvas');
        barCanvas.style.height = '260px'; // Changed from maxHeight
        barCanvas.style.maxHeight = '260px';
        barSection.querySelector('.analytics-section-body').appendChild(barCanvas);
        chartsRow.appendChild(barSection);

        root.appendChild(chartsRow);

        // === CHARTS ROW 2 (trend line - full width) ===
        const trendRow = document.createElement('div');
        trendRow.className = 'analytics-charts-row one-col';

        // Line: Monthly Trend
        const lineSection = createSection('Xu hướng 12 tháng', 'history');
        const lineCanvas = document.createElement('canvas');
        lineCanvas.style.height = '340px';
        lineCanvas.style.maxHeight = '340px';
        lineSection.querySelector('.analytics-section-body').appendChild(lineCanvas);
        trendRow.appendChild(lineSection);

        root.appendChild(trendRow);

        // Render all charts
        requestAnimationFrame(() => {
            if (barChart) barChart.destroy();
            if (doughnutChart) doughnutChart.destroy();
            if (lineChart) lineChart.destroy();

            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const textColor = isDark ? '#94A3B8' : '#64748B';
            const gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(100,116,139,0.1)';

            // Doughnut (enhanced tooltip with % and count)
            if (costByType?.length > 0) {
                const total = costByType.reduce((s, d) => s + d.totalCost, 0);
                doughnutChart = new Chart(doughnutCanvas.getContext('2d'), {
                    type: 'doughnut',
                    data: {
                        labels: costByType.map(d => TYPE_LABELS[d.type] || d.type),
                        datasets: [{ data: costByType.map(d => d.totalCost), backgroundColor: CHART_COLORS.slice(0, costByType.length), borderWidth: 0, hoverOffset: 8 }],
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false, cutout: '65%',
                        plugins: {
                            legend: { position: 'bottom', labels: { color: textColor, padding: 16, usePointStyle: true, pointStyle: 'circle', boxWidth: 8, font: { size: 12 } } },
                            tooltip: {
                                callbacks: {
                                    label: (ctx) => {
                                        const pct = total > 0 ? ((ctx.raw / total) * 100).toFixed(1) : 0;
                                        const items = costByType[ctx.dataIndex]?.totalItems || 0;
                                        return ` ${ctx.label}: ${formatVND(ctx.raw)} (${pct}% · ${items} mục)`;
                                    },
                                },
                            },
                        },
                    },
                });
            }

            // Bar
            if (costByYear?.length > 0) {
                const sorted = [...costByYear].sort((a, b) => a.year - b.year);
                barChart = new Chart(barCanvas.getContext('2d'), {
                    type: 'bar',
                    data: {
                        labels: sorted.map(d => `${d.year}`),
                        datasets: [{ label: 'Chi phí', data: sorted.map(d => d.totalCost), backgroundColor: '#6366F1', borderRadius: 4, barPercentage: 0.5, maxBarThickness: 45 }],
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        scales: {
                            y: { beginAtZero: true, ticks: { color: textColor, callback: v => formatVNDCompact(v) }, grid: { color: gridColor } },
                            x: { ticks: { color: textColor }, grid: { display: false } },
                        },
                        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${formatVND(ctx.raw)}` } } },
                    },
                });
            }

            // Line Chart: Monthly Trend
            if (monthlyTrend?.length > 0) {
                lineChart = new Chart(lineCanvas.getContext('2d'), {
                    type: 'line',
                    data: {
                        labels: monthlyTrend.map(d => d.label),
                        datasets: [{
                            label: 'Chi phí',
                            data: monthlyTrend.map(d => d.totalCost),
                            borderColor: '#6366F1',
                            backgroundColor: 'rgba(99,102,241,0.08)',
                            borderWidth: 2,
                            pointRadius: 3,
                            pointBackgroundColor: '#6366F1',
                            tension: 0.3,
                            fill: true,
                        }],
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        scales: {
                            y: { beginAtZero: true, ticks: { color: textColor, callback: v => formatVNDCompact(v) }, grid: { color: gridColor } },
                            x: { ticks: { color: textColor, maxRotation: 45 }, grid: { display: false } },
                        },
                        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${formatVND(ctx.raw)}` } } },
                    },
                });
            }
        });

        // === TABLES ROW (2 columns) ===
        const tablesRow = document.createElement('div');
        tablesRow.className = 'analytics-tables-row';

        // Customer Table with pagination
        if (costByCustomer?.length > 0) {
            const section = createSection(`Chi phí theo khách hàng (${costByCustomer.length})`, 'user');
            const sumCost = costByCustomer.reduce((s, d) => s + d.totalCost, 0);
            const PAGE_SIZE = 10;
            let currentPage = 0;
            const totalPages = Math.ceil(costByCustomer.length / PAGE_SIZE);

            const renderCustomerPage = () => {
                const start = currentPage * PAGE_SIZE;
                const pageItems = costByCustomer.slice(start, start + PAGE_SIZE);

                let html = `<table class="analytics-table"><thead><tr><th></th><th>Khách hàng</th><th class="text-center">Mục</th><th class="text-right">Tổng chi phí</th><th style="width:120px"></th></tr></thead><tbody>`;
                pageItems.forEach((row, idx) => {
                    const rank = start + idx + 1;
                    const pct = sumCost > 0 ? Math.round((row.totalCost / sumCost) * 100) : 0;
                    html += `<tr class="drilldown-row" data-customer="${row.customer}" style="cursor:pointer" title="Click để xem dịch vụ"><td class="text-center"><span class="rank-num">${rank}</span></td><td class="font-medium">${row.customer}</td><td class="text-center">${row.totalItems}</td><td class="text-right font-medium">${formatVND(row.totalCost)}</td><td><div class="cost-bar-container"><div class="cost-bar"><div class="cost-bar-fill" style="width:${pct}%;background:var(--color-primary)"></div></div><span class="cost-bar-pct">${pct}%</span></div></td></tr>`;
                });
                html += `</tbody></table>`;

                if (totalPages > 1) {
                    html += `<div class="table-pagination">
                        <button class="btn-page btn-prev" ${currentPage === 0 ? 'disabled' : ''}>← Trước</button>
                        <span class="page-info">${currentPage + 1} / ${totalPages}</span>
                        <button class="btn-page btn-next" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>Tiếp →</button>
                    </div>`;
                }

                section.querySelector('.analytics-section-body').innerHTML = html;

                // Bind drilldown
                section.querySelectorAll('.drilldown-row[data-customer]').forEach(tr => {
                    tr.addEventListener('click', () => {
                        navigate('/analytics/customer/' + encodeURIComponent(tr.dataset.customer));
                    });
                });

                // Bind pagination
                const prevBtn = section.querySelector('.btn-prev');
                const nextBtn = section.querySelector('.btn-next');
                if (prevBtn) prevBtn.addEventListener('click', () => { currentPage--; renderCustomerPage(); });
                if (nextBtn) nextBtn.addEventListener('click', () => { currentPage++; renderCustomerPage(); });
            };

            renderCustomerPage();
            tablesRow.appendChild(section);
        }

        // Provider Table with pagination
        if (costByProvider?.length > 0) {
            const section = createSection(`Chi phí theo nhà cung cấp (${costByProvider.length})`, 'server');
            const sumCost = costByProvider.reduce((s, d) => s + d.totalCost, 0);
            const PAGE_SIZE = 10;
            let currentPage = 0;
            const totalPages = Math.ceil(costByProvider.length / PAGE_SIZE);

            const renderProviderPage = () => {
                const start = currentPage * PAGE_SIZE;
                const pageItems = costByProvider.slice(start, start + PAGE_SIZE);

                let html = `<table class="analytics-table"><thead><tr><th>Nhà cung cấp</th><th class="text-center">Mục</th><th class="text-right">Tổng chi phí</th><th style="width:120px"></th></tr></thead><tbody>`;
                pageItems.forEach(row => {
                    const pct = sumCost > 0 ? Math.round((row.totalCost / sumCost) * 100) : 0;
                    html += `<tr class="drilldown-row" data-provider="${row.provider}" style="cursor:pointer" title="Click để xem dịch vụ"><td class="font-medium provider-cell"><span class="provider-icon-slot"></span>${row.provider}</td><td class="text-center">${row.totalItems}</td><td class="text-right font-medium">${formatVND(row.totalCost)}</td><td><div class="cost-bar-container"><div class="cost-bar"><div class="cost-bar-fill" style="width:${pct}%;background:#F59E0B"></div></div><span class="cost-bar-pct">${pct}%</span></div></td></tr>`;
                });
                html += `</tbody></table>`;

                if (totalPages > 1) {
                    html += `<div class="table-pagination">
                        <button class="btn-page btn-prev" ${currentPage === 0 ? 'disabled' : ''}>← Trước</button>
                        <span class="page-info">${currentPage + 1} / ${totalPages}</span>
                        <button class="btn-page btn-next" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>Tiếp →</button>
                    </div>`;
                }

                section.querySelector('.analytics-section-body').innerHTML = html;

                // Inject provider icons
                requestAnimationFrame(() => {
                    section.querySelectorAll('.provider-icon-slot').forEach(slot => {
                        slot.appendChild(icon(icons.server, 14));
                    });
                });

                // Bind drilldown
                section.querySelectorAll('.drilldown-row[data-provider]').forEach(tr => {
                    tr.addEventListener('click', () => {
                        navigate('/analytics/provider/' + encodeURIComponent(tr.dataset.provider));
                    });
                });

                // Bind pagination
                const prevBtn = section.querySelector('.btn-prev');
                const nextBtn = section.querySelector('.btn-next');
                if (prevBtn) prevBtn.addEventListener('click', () => { currentPage--; renderProviderPage(); });
                if (nextBtn) nextBtn.addEventListener('click', () => { currentPage++; renderProviderPage(); });
            };

            renderProviderPage();
            tablesRow.appendChild(section);
        }

        root.appendChild(tablesRow);

        // === TABLE: By Year with YoY ===
        if (costByYear?.length > 0) {
            const section = createSection('Lịch sử chi phí theo năm', 'history');
            const sorted = [...costByYear].sort((a, b) => b.year - a.year);
            const PAGE_SIZE = 10;
            let currentPage = 0;
            const totalPages = Math.ceil(sorted.length / PAGE_SIZE);

            const renderYearPage = () => {
                const start = currentPage * PAGE_SIZE;
                const pageItems = sorted.slice(start, start + PAGE_SIZE);

                let html = `<table class="analytics-table"><thead><tr><th>Năm</th><th class="text-center">Lần gia hạn</th><th class="text-right">Tổng chi phí</th><th class="text-center">YoY</th></tr></thead><tbody>`;
                pageItems.forEach((row) => {
                    // Find previous year in the full sorted array for YoY calculation
                    const rowIdx = sorted.findIndex(r => r.year === row.year);
                    const prev = sorted[rowIdx + 1];
                    const isThisYear = row.year === new Date().getFullYear();
                    const tamTinh = isThisYear ? ' <span style="font-size:11px;opacity:0.6;font-weight:normal">(tạm tính)</span>' : '';
                    let yoyHTML = '<span class="yoy-badge neutral">—</span>';
                    if (prev && prev.totalCost > 0) {
                        const change = ((row.totalCost - prev.totalCost) / prev.totalCost * 100).toFixed(0);
                        if (change > 0) yoyHTML = `<span class="yoy-badge up">↑ ${change}%${tamTinh}</span>`;
                        else if (change < 0) yoyHTML = `<span class="yoy-badge down">↓ ${Math.abs(change)}%${tamTinh}</span>`;
                        else yoyHTML = `<span class="yoy-badge neutral">= 0%${tamTinh}</span>`;
                    }
                    html += `<tr${isThisYear ? ' style="background:rgba(99,102,241,0.06)"' : ''}><td class="font-medium">${row.year}${isThisYear ? ' ⬤' : ''}</td><td class="text-center">${row.totalItems}</td><td class="text-right font-medium">${formatVND(row.totalCost)}</td><td class="text-center">${yoyHTML}</td></tr>`;
                });
                html += `</tbody></table>`;

                if (totalPages > 1) {
                    html += `<div class="table-pagination">
                        <button class="btn-page btn-prev" ${currentPage === 0 ? 'disabled' : ''}>← Trước</button>
                        <span class="page-info">${currentPage + 1} / ${totalPages}</span>
                        <button class="btn-page btn-next" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>Tiếp →</button>
                    </div>`;
                }

                section.querySelector('.analytics-section-body').innerHTML = html;

                // Bind pagination
                const prevBtn = section.querySelector('.btn-prev');
                const nextBtn = section.querySelector('.btn-next');
                if (prevBtn) prevBtn.addEventListener('click', () => { currentPage--; renderYearPage(); });
                if (nextBtn) nextBtn.addEventListener('click', () => { currentPage++; renderYearPage(); });
            };

            renderYearPage();
            root.appendChild(section);
        }

        // === YTD COMPARISON: Same-period (quarterly) comparison across years ===
        if (ytdComparison?.data?.length > 1) {
            const QUARTER_NAMES = ['', 'Quý I', 'Quý II', 'Quý III', 'Quý IV'];
            const q = ytdComparison.quarter;
            const qLabel = QUARTER_NAMES[q] || `Q${q}`;
            const monthRange = `T1-T${ytdComparison.quarterEndMonth}`;
            const ytdSection = createSection(`So sánh cùng kỳ (${qLabel})`, 'chart');
            const ytdData = ytdComparison.data;
            const thisYear = ytdData[0];
            const PAGE_SIZE = 10;
            let currentPage = 0;
            const totalPages = Math.ceil(ytdData.length / PAGE_SIZE);

            const renderYtdPage = () => {
                const start = currentPage * PAGE_SIZE;
                const pageItems = ytdData.slice(start, start + PAGE_SIZE);

                let html = `<div style="padding: 0 16px 8px; font-size: 13px; color: var(--color-text-muted)">
                    So sánh chi phí gia hạn cùng kỳ ${qLabel} (${monthRange}) qua các năm
                </div>`;
                html += `<table class="analytics-table"><thead><tr>
                    <th>Năm</th>
                    <th class="text-center">Lần gia hạn</th>
                    <th class="text-right">Chi phí (${qLabel})</th>
                    <th class="text-center">So với ${thisYear.year}</th>
                </tr></thead><tbody>`;

                pageItems.forEach((row) => {
                    const originalIdx = ytdData.indexOf(row);
                    let compareHTML = '';
                    if (originalIdx === 0) {
                        compareHTML = '<span class="yoy-badge neutral" style="font-weight:600">Năm nay <span style="font-size:11px;opacity:0.6;font-weight:normal">(tạm tính)</span></span>';
                    } else {
                        if (thisYear.totalCost > 0 || row.totalCost > 0) {
                            if (thisYear.totalCost > 0) {
                                const pct = (((row.totalCost - thisYear.totalCost) / thisYear.totalCost) * 100).toFixed(0);
                                if (pct > 0) compareHTML = `<span class="yoy-badge up">↑ ${pct}%</span>`;
                                else if (pct < 0) compareHTML = `<span class="yoy-badge down">↓ ${Math.abs(pct)}%</span>`;
                                else compareHTML = `<span class="yoy-badge neutral">= 0%</span>`;
                            } else {
                                compareHTML = '<span class="yoy-badge neutral">—</span>';
                            }
                        } else {
                            compareHTML = '<span class="yoy-badge neutral">—</span>';
                        }
                    }

                    const isCurrentYear = originalIdx === 0;
                    const rowStyle = isCurrentYear ? 'background: rgba(99,102,241,0.06); font-weight: 600' : '';
                    html += `<tr style="${rowStyle}">
                        <td class="font-medium">${row.year}${isCurrentYear ? ' ⬤' : ''}</td>
                        <td class="text-center">${row.totalItems}</td>
                        <td class="text-right font-medium">${formatVND(row.totalCost)}</td>
                        <td class="text-center">${compareHTML}</td>
                    </tr>`;
                });
                html += `</tbody></table>`;

                if (totalPages > 1) {
                    html += `<div class="table-pagination">
                        <button class="btn-page btn-prev" ${currentPage === 0 ? 'disabled' : ''}>← Trước</button>
                        <span class="page-info">${currentPage + 1} / ${totalPages}</span>
                        <button class="btn-page btn-next" ${currentPage >= totalPages - 1 ? 'disabled' : ''}>Tiếp →</button>
                    </div>`;
                }

                ytdSection.querySelector('.analytics-section-body').innerHTML = html;

                // Bind pagination
                const prevBtn = ytdSection.querySelector('.btn-prev');
                const nextBtn = ytdSection.querySelector('.btn-next');
                if (prevBtn) prevBtn.addEventListener('click', () => { currentPage--; renderYtdPage(); });
                if (nextBtn) nextBtn.addEventListener('click', () => { currentPage++; renderYtdPage(); });
            };

            renderYtdPage();
            root.appendChild(ytdSection);
        }

        // Empty state
        if (!costByCustomer?.length && !costByType?.length && !costByYear?.length) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.innerHTML = `<div class="empty-icon"><span id="empty-analytics-icon"></span></div><div class="empty-title">Chưa có dữ liệu</div><div class="empty-description">Thêm dịch vụ và gia hạn để xem thống kê chi phí</div>`;
            root.appendChild(empty);
            requestAnimationFrame(() => { const el = root.querySelector('#empty-analytics-icon'); if (el) el.appendChild(icon(icons.chart, 36)); });
        }
    };

    const cleanup = () => {
        if (barChart) { barChart.destroy(); barChart = null; }
        if (doughnutChart) { doughnutChart.destroy(); doughnutChart = null; }
        if (lineChart) { lineChart.destroy(); lineChart = null; }
    };

    return { root, update, cleanup };
}

// === HELPERS ===

function animateCounter(el, target, useFull = false) {
    if (target === 0) { el.textContent = '0 ₫'; return; }
    const duration = 800;
    const steps = 30;
    const increment = target / steps;
    let current = 0;
    let step = 0;
    const timer = setInterval(() => {
        step++;
        current = Math.min(current + increment, target);
        el.textContent = useFull ? formatVND(Math.round(current)) : formatVNDCompact(Math.round(current));
        if (step >= steps) {
            clearInterval(timer);
            el.textContent = useFull ? formatVND(target) : formatVNDCompact(target);
        }
    }, duration / steps);
}

function createSection(title, iconName) {
    const section = document.createElement('div');
    section.className = 'analytics-section';
    section.innerHTML = `
        <div class="analytics-section-header">
            <span id="section-icon-${iconName}-${Date.now()}"></span>
            <h2 class="analytics-section-title">${title}</h2>
        </div>
        <div class="analytics-section-body"></div>
    `;
    const iconSlot = section.querySelector(`[id^="section-icon-${iconName}"]`);
    requestAnimationFrame(() => { if (iconSlot && icons[iconName]) iconSlot.appendChild(icon(icons[iconName], 18)); });
    return section;
}

function createSkeleton() {
    const el = document.createElement('div');
    el.innerHTML = `
        <div class="analytics-cards">
            <div class="analytics-stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
            <div class="analytics-stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
            <div class="analytics-stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
            <div class="analytics-stat-card"><div class="skeleton-line" style="width:60%;height:20px;margin-bottom:8px"></div><div class="skeleton-line" style="width:40%;height:32px"></div></div>
        </div>
    `;
    return el;
}
