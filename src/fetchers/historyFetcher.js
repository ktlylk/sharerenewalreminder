/**
 * History fetcher — Supabase queries for renewal_history table
 */
import { supabase } from '../api.js';
import { createAuditEntry } from './auditFetcher.js';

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

    // 4. Audit: log renew action
    const changes = {
        expiry_date: { old: old_expiry, new: new_expiry },
    };
    if (cost !== undefined) changes.cost = { old: null, new: cost };
    if (period_months !== undefined) changes.renewal_period = { old: null, new: period_months };
    createAuditEntry(renewal_id, 'renew', changes);

    return data;
}

/**
 * Fetch ALL renewal history for backup export
 * @returns {Promise<Array>}
 */
export async function fetchAllHistory() {
    const { data, error } = await supabase
        .from('renewal_history')
        .select('*')
        .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
}

/**
 * Import history records via upsert (merge by ID)
 * @param {Array} records - Array of history objects
 * @returns {Promise<number>} Number of imported records
 */
export async function importHistory(records) {
    if (!records?.length) return 0;

    const { data, error } = await supabase
        .from('renewal_history')
        .upsert(records, { onConflict: 'id' })
        .select();

    if (error) throw error;
    return data.length;
}
