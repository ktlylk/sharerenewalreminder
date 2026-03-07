/**
 * Analytics fetcher — Supabase queries for cost analytics
 * Uses Hybrid Data Source: renewal_history + virtual entries from renewals table
 */
import { supabase } from '../api.js';

/**
 * Fetch combined history data from both renewal_history and renewals tables.
 * For each active renewal without any record in renewal_history, creates a
 * virtual entry using purchase_date (or fallback to created_at) and cost.
 * This ensures charts show data even for services that haven't been renewed in-app yet.
 * @returns {Promise<Array<{ renewed_date: string, cost: number }>>}
 */
async function fetchCombinedHistoryData() {
    // 1. Fetch all real history records
    const { data: historyData, error: histErr } = await supabase
        .from('renewal_history')
        .select('renewal_id, renewed_date, cost');

    if (histErr) throw histErr;

    // 2. Fetch all active, non-deleted renewals
    const { data: renewalsData, error: renErr } = await supabase
        .from('renewals')
        .select('id, purchase_date, created_at, cost')
        .eq('is_active', true)
        .is('deleted_at', null);

    if (renErr) throw renErr;

    // 3. Find renewal IDs that already have history records
    const idsWithHistory = new Set(historyData.map(h => h.renewal_id));

    // 4. Create virtual entries for renewals without history
    const virtualEntries = [];
    for (const renewal of renewalsData) {
        if (!idsWithHistory.has(renewal.id)) {
            const date = renewal.purchase_date || renewal.created_at;
            if (date && renewal.cost) {
                virtualEntries.push({
                    renewed_date: date,
                    cost: renewal.cost,
                });
            }
        }
    }

    // 5. Combine real history + virtual entries
    const combined = [
        ...historyData.map(h => ({ renewed_date: h.renewed_date, cost: h.cost })),
        ...virtualEntries,
    ];

    return combined;
}

/**
 * Fetch cost grouped by customer
 * @returns {Promise<Array<{ customer, totalItems, totalCost }>>}
 */
export async function fetchCostByCustomer() {
    const { data, error } = await supabase
        .from('renewals')
        .select('customer, cost')
        .eq('is_active', true);

    if (error) throw error;
    return aggregateBy(data, 'customer');
}

/**
 * Fetch cost grouped by service type
 * @returns {Promise<Array<{ type, totalItems, totalCost }>>}
 */
export async function fetchCostByType() {
    const { data, error } = await supabase
        .from('renewals')
        .select('type, cost')
        .eq('is_active', true);

    if (error) throw error;
    return aggregateBy(data, 'type');
}

/**
 * Fetch cost grouped by year from combined history + renewals data
 * @returns {Promise<Array<{ year, totalItems, totalCost }>>}
 */
export async function fetchCostByYear() {
    const data = await fetchCombinedHistoryData();

    const grouped = {};
    for (const item of data) {
        const year = new Date(item.renewed_date).getFullYear();
        if (!grouped[year]) grouped[year] = { year, totalItems: 0, totalCost: 0 };
        grouped[year].totalItems++;
        grouped[year].totalCost += item.cost || 0;
    }

    return Object.values(grouped).sort((a, b) => b.year - a.year);
}

/**
 * Fetch cost grouped by provider
 * @returns {Promise<Array<{ provider, totalItems, totalCost }>>}
 */
export async function fetchCostByProvider() {
    const { data, error } = await supabase
        .from('renewals')
        .select('provider, cost')
        .eq('is_active', true);

    if (error) throw error;
    return aggregateBy(data, 'provider');
}

/**
 * Fetch monthly cost trend from combined data (last 12 months)
 * @returns {Promise<Array<{ month, label, totalItems, totalCost }>>}
 */
export async function fetchMonthlyTrend() {
    const data = await fetchCombinedHistoryData();

    // Generate last 12 months as keys
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = `T${d.getMonth() + 1}/${d.getFullYear() % 100}`;
        months.push({ month: key, label, totalItems: 0, totalCost: 0 });
    }

    // Fill in data
    const monthMap = {};
    months.forEach(m => { monthMap[m.month] = m; });
    for (const item of data) {
        const d = new Date(item.renewed_date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (monthMap[key]) {
            monthMap[key].totalItems++;
            monthMap[key].totalCost += item.cost || 0;
        }
    }

    return months;
}

/**
 * Fetch quarterly YTD comparison: cost per year using months up to end of current quarter.
 * Uses combined history + renewals data.
 * Q1 = T1-T3, Q2 = T1-T6, Q3 = T1-T9, Q4 = T1-T12 (full year)
 * @returns {Promise<{ quarter: number, quarterEndMonth: number, data: Array<{ year, totalItems, totalCost }> }>}
 */
export async function fetchYTDComparison() {
    const data = await fetchCombinedHistoryData();

    const now = new Date();
    const currentMonth = now.getMonth() + 1; // 1-12
    const quarter = Math.ceil(currentMonth / 3); // 1-4
    const quarterEndMonth = quarter * 3; // 3, 6, 9, 12

    const grouped = {};
    for (const item of data) {
        const d = new Date(item.renewed_date);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;

        // Only include months <= quarterEndMonth for fair quarterly comparison
        if (month > quarterEndMonth) continue;

        if (!grouped[year]) grouped[year] = { year, totalItems: 0, totalCost: 0 };
        grouped[year].totalItems++;
        grouped[year].totalCost += item.cost || 0;
    }

    return {
        quarter,
        quarterEndMonth,
        data: Object.values(grouped).sort((a, b) => b.year - a.year),
    };
}

/**
 * Helper: aggregate items by field
 * @param {Array} items
 * @param {string} field
 * @returns {Array<{ [field], totalItems, totalCost }>}
 */
function aggregateBy(items, field) {
    const grouped = {};
    for (const item of items) {
        const key = item[field] || 'Không xác định';
        if (!grouped[key]) grouped[key] = { [field]: key, totalItems: 0, totalCost: 0 };
        grouped[key].totalItems++;
        grouped[key].totalCost += item.cost || 0;
    }
    return Object.values(grouped).sort((a, b) => b.totalCost - a.totalCost);
}
