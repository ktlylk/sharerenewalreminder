/**
 * API Route: /api/renewals/[id]/history
 * Methods: GET, POST
 * Manages renewal history records
 */
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    const { id } = req.query; // renewal_id from URL path

    if (!id) {
        return res.status(400).json({ data: null, error: 'Missing renewal id' });
    }

    try {
        switch (req.method) {
            case 'GET':
                return await handleGet(id, res);
            case 'POST':
                return await handlePost(id, req, res);
            default:
                return res.status(405).json({ data: null, error: 'Method not allowed' });
        }
    } catch (err) {
        console.error('[api/history]', err.message);
        return res.status(500).json({ data: null, error: err.message });
    }
}

/**
 * GET /api/renewals/[id]/history — list history for a renewal
 */
async function handleGet(renewalId, res) {
    const { data, error } = await supabase
        .from('renewal_history')
        .select('*')
        .eq('renewal_id', renewalId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return res.json({ data, error: null });
}

/**
 * POST /api/renewals/[id]/history — create renew record + update renewal
 * Body: { renewed_date, old_expiry, new_expiry, cost, period_months, notes? }
 *
 * Side effects:
 * 1. INSERT into renewal_history
 * 2. UPDATE renewals SET expiry_date = new_expiry, cost = new_cost
 * 3. DELETE notification_log for this renewal (reset notifications)
 */
async function handlePost(renewalId, req, res) {
    const { renewed_date, old_expiry, new_expiry, cost, period_months, notes } = req.body;

    if (!renewed_date || !old_expiry || !new_expiry) {
        return res.status(400).json({
            data: null,
            error: 'Missing required fields: renewed_date, old_expiry, new_expiry'
        });
    }

    // 1. Insert history record
    const { data: history, error: historyError } = await supabase
        .from('renewal_history')
        .insert([{ renewal_id: renewalId, renewed_date, old_expiry, new_expiry, cost, period_months, notes }])
        .select()
        .single();

    if (historyError) throw historyError;

    // 2. Update renewal with new expiry and cost
    const updateFields = { expiry_date: new_expiry };
    if (cost !== undefined) updateFields.cost = cost;
    if (period_months !== undefined) updateFields.renewal_period = period_months;

    const { error: updateError } = await supabase
        .from('renewals')
        .update(updateFields)
        .eq('id', renewalId);

    if (updateError) throw updateError;

    // 3. Reset notification log for this renewal
    const { error: deleteError } = await supabase
        .from('notification_log')
        .delete()
        .eq('renewal_id', renewalId);

    if (deleteError) {
        console.warn('[api/history] Failed to reset notification_log:', deleteError.message);
    }

    return res.status(201).json({ data: history, error: null });
}
