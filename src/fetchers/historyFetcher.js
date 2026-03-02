/**
 * History fetcher — Supabase queries for renewal_history table
 */
import { supabase } from '../api.js';

/**
 * Fetch renewal history for a specific renewal
 * @param {string} renewalId - UUID
 * @returns {Promise<Array>}
 */
export async function fetchHistory(renewalId) {
    const { data, error } = await supabase
        .from('renewal_history')
        .select('*')
        .eq('renewal_id', renewalId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
}

/**
 * Create a renew record and update the parent renewal
 * @param {Object} record - { renewal_id, renewed_date, old_expiry, new_expiry, cost, period_months, notes? }
 * @returns {Promise<Object>}
 */
export async function createRenewRecord(record) {
    const { renewal_id, renewed_date, old_expiry, new_expiry, cost, period_months, notes } = record;

    // 1. Insert history record
    const { data, error } = await supabase
        .from('renewal_history')
        .insert([{ renewal_id, renewed_date, old_expiry, new_expiry, cost, period_months, notes }])
        .select()
        .single();

    if (error) throw error;

    // 2. Update renewal expiry + cost
    const updateFields = { expiry_date: new_expiry };
    if (cost !== undefined) updateFields.cost = cost;
    if (period_months !== undefined) updateFields.renewal_period = period_months;

    const { error: updateError } = await supabase
        .from('renewals')
        .update(updateFields)
        .eq('id', renewal_id);

    if (updateError) throw updateError;

    // 3. Reset notification log
    await supabase
        .from('notification_log')
        .delete()
        .eq('renewal_id', renewal_id);

    return data;
}
