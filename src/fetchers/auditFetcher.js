/**
 * Audit fetcher — Supabase queries for audit_log table
 * Tracks all changes: create, update, renew, delete
 */
import { supabase } from '../api.js';

/**
 * Fetch audit log for a specific renewal
 * @param {string} renewalId - UUID
 * @returns {Promise<Array>}
 */
export async function fetchAuditLog(renewalId) {
    const { data, error } = await supabase
        .from('audit_log')
        .select('*')
        .eq('renewal_id', renewalId)
        .order('created_at', { ascending: false });

    if (error) {
        // Table may not exist yet — return empty
        if (error.code === '42P01' || error.message?.includes('does not exist')) {
            console.warn('[AuditLog] Table not found, skipping.');
            return [];
        }
        throw error;
    }
    return data || [];
}

/**
 * Create an audit log entry
 * @param {string} renewalId - UUID
 * @param {string} action - 'create' | 'update' | 'renew' | 'delete'
 * @param {Object|null} changes - { field: { old, new } } or null
 * @returns {Promise<Object>}
 */
export async function createAuditEntry(renewalId, action, changes = null) {
    try {
        const { data, error } = await supabase
            .from('audit_log')
            .insert([{ renewal_id: renewalId, action, changes }])
            .select()
            .single();

        if (error) {
            // Don't throw if table doesn't exist — audit is non-critical
            console.warn('[AuditLog] Insert failed:', error.message);
            return null;
        }
        return data;
    } catch (err) {
        console.warn('[AuditLog] Insert error:', err);
        return null;
    }
}

/**
 * Compute diff between old and new objects
 * @param {Object} oldData
 * @param {Object} newData
 * @param {string[]} fields - Fields to compare
 * @returns {Object|null} - { field: { old, new } } or null if no changes
 */
export function computeDiff(oldData, newData, fields) {
    const changes = {};
    for (const field of fields) {
        const oldVal = oldData[field] ?? null;
        const newVal = newData[field] ?? null;
        if (String(oldVal) !== String(newVal)) {
            changes[field] = { old: oldVal, new: newVal };
        }
    }
    return Object.keys(changes).length > 0 ? changes : null;
}
