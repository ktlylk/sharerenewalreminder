/**
 * API Route: /api/analytics
 * Methods: GET
 * Query: ?by=customer|type|provider|year
 */
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'GET') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    const { by } = req.query;

    try {
        let data;

        switch (by) {
            case 'customer':
                data = await getCostByCustomer();
                break;
            case 'type':
                data = await getCostByType();
                break;
            case 'provider':
                data = await getCostByProvider();
                break;
            case 'year':
                data = await getCostByYear();
                break;
            default:
                data = await getSummary();
                break;
        }

        return res.json({ data, error: null });
    } catch (err) {
        console.error('[api/analytics]', err.message);
        return res.status(500).json({ data: null, error: err.message });
    }
}

/**
 * Default summary: total items, overdue count, expiring count, monthly cost
 */
async function getSummary() {
    const { data: renewals, error } = await supabase
        .from('renewals')
        .select('id, expiry_date, cost')
        .eq('is_active', true);

    if (error) throw error;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let totalItems = renewals.length;
    let overdueCount = 0;
    let expiringCount = 0;
    let monthlyCost = 0;

    for (const r of renewals) {
        const expiry = new Date(r.expiry_date);
        const daysRemaining = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));

        if (daysRemaining < 0) overdueCount++;
        if (daysRemaining >= 0 && daysRemaining <= 30) expiringCount++;
        if (expiry.getMonth() === currentMonth && expiry.getFullYear() === currentYear) {
            monthlyCost += r.cost || 0;
        }
    }

    return { totalItems, overdueCount, expiringCount, monthlyCost };
}

/**
 * Cost grouped by customer
 */
async function getCostByCustomer() {
    const { data, error } = await supabase
        .from('renewals')
        .select('customer, cost')
        .eq('is_active', true);

    if (error) throw error;
    return aggregateBy(data, 'customer');
}

/**
 * Cost grouped by type
 */
async function getCostByType() {
    const { data, error } = await supabase
        .from('renewals')
        .select('type, cost')
        .eq('is_active', true);

    if (error) throw error;
    return aggregateBy(data, 'type');
}

/**
 * Cost grouped by provider
 */
async function getCostByProvider() {
    const { data, error } = await supabase
        .from('renewals')
        .select('provider, cost')
        .eq('is_active', true);

    if (error) throw error;
    return aggregateBy(data, 'provider');
}

/**
 * Cost by year from renewal_history
 */
async function getCostByYear() {
    const { data, error } = await supabase
        .from('renewal_history')
        .select('renewed_date, cost');

    if (error) throw error;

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
 * Helper: aggregate items by a field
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
