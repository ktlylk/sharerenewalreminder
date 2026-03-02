/**
 * Renewals fetcher — Supabase queries for renewals table
 */
import { supabase } from '../api.js';
import { createAuditEntry, computeDiff } from './auditFetcher.js';

const AUDIT_FIELDS = ['name', 'type', 'customer', 'provider', 'expiry_date', 'cost', 'renewal_period', 'purchase_date', 'notes'];

/**
 * Fetch all active renewals, sorted by expiry_date ASC
 * @returns {Promise<Array>}
 */
export async function fetchRenewals() {
    const { data, error } = await supabase
        .from('renewals')
        .select('*, renewal_history(count)')
        .eq('is_active', true)
        .order('expiry_date', { ascending: true });

    if (error) throw error;

    // Map renewal_history count to a simpler field
    return data.map(r => ({
        ...r,
        renew_count: r.renewal_history?.[0]?.count || 0,
    }));
}

/**
 * Fetch a single renewal by ID
 * @param {string} id - UUID
 * @returns {Promise<Object>}
 */
export async function fetchRenewalById(id) {
    const { data, error } = await supabase
        .from('renewals')
        .select('*')
        .eq('id', id)
        .single();

    if (error) throw error;
    return data;
}

/**
 * Create a new renewal
 * @param {Object} renewal - { name, type, customer?, provider?, expiry_date, cost?, renewal_period?, notes? }
 * @returns {Promise<Object>}
 */
export async function createRenewal(renewal) {
    const { data, error } = await supabase
        .from('renewals')
        .insert([renewal])
        .select()
        .single();

    if (error) throw error;

    // Audit: log create
    createAuditEntry(data.id, 'create', null);

    return data;
}

/**
 * Update a renewal
 * @param {string} id - UUID
 * @param {Object} updates - partial renewal fields
 * @returns {Promise<Object>}
 */
export async function updateRenewal(id, updates) {
    // Fetch old data for diff
    let oldData = null;
    try {
        oldData = await fetchRenewalById(id);
    } catch { /* ignore */ }

    const { data, error } = await supabase
        .from('renewals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    // Audit: log update with diff
    if (oldData) {
        const changes = computeDiff(oldData, data, AUDIT_FIELDS);
        if (changes) createAuditEntry(id, 'update', changes);
    }

    return data;
}

/**
 * Soft delete a renewal (set is_active = false)
 * @param {string} id - UUID
 * @returns {Promise<void>}
 */
export async function deleteRenewal(id) {
    const { error } = await supabase
        .from('renewals')
        .update({ is_active: false })
        .eq('id', id);

    if (error) throw error;

    // Audit: log delete
    createAuditEntry(id, 'delete', null);
}

/**
 * Fetch ALL renewals (including inactive) for backup export
 * @returns {Promise<Array>}
 */
export async function fetchAllRenewals() {
    const { data, error } = await supabase
        .from('renewals')
        .select('*')
        .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
}

/**
 * Import renewals via upsert (merge by ID)
 * @param {Array} renewals - Array of renewal objects
 * @returns {Promise<number>} Number of imported records
 */
export async function importRenewals(renewals) {
    if (!renewals?.length) return 0;

    const { data, error } = await supabase
        .from('renewals')
        .upsert(renewals, { onConflict: 'id' })
        .select();

    if (error) throw error;
    return data.length;
}
