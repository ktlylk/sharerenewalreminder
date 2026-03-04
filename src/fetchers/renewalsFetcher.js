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
export async function fetchRenewals({ includeArchived = false } = {}) {
    let query = supabase
        .from('renewals')
        .select('*, renewal_history(count)')
        .eq('is_active', true)
        .is('deleted_at', null);

    if (!includeArchived) {
        query = query.is('archived_at', null);
    }

    const { data, error } = await query.order('expiry_date', { ascending: true });

    if (error) throw error;

    // Map renewal_history count to a simpler field
    return data.map(r => ({
        ...r,
        renew_count: r.renewal_history?.[0]?.count || 0,
    }));
}

/**
 * Fetch all trashed renewals, sorted by deleted_at DESC (newest first)
 * @returns {Promise<Array>}
 */
export async function fetchTrashedRenewals() {
    const { data, error } = await supabase
        .from('renewals')
        .select('*')
        .eq('is_active', false)
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false });

    if (error) throw error;
    return data || [];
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
 * Soft delete a renewal (move to trash)
 * Sets is_active = false and deleted_at = NOW()
 * @param {string} id - UUID
 * @returns {Promise<void>}
 */
export async function deleteRenewal(id) {
    const { error } = await supabase
        .from('renewals')
        .update({ is_active: false, deleted_at: new Date().toISOString() })
        .eq('id', id);

    if (error) throw error;

    // Audit: log delete
    createAuditEntry(id, 'delete', null);
}

/**
 * Archive a renewal
 * Sets archived_at = NOW()
 * @param {string} id - UUID
 * @returns {Promise<void>}
 */
export async function archiveRenewal(id) {
    const { error } = await supabase
        .from('renewals')
        .update({ archived_at: new Date().toISOString() })
        .eq('id', id);

    if (error) throw error;
    createAuditEntry(id, 'archive', null);
}

/**
 * Unarchive a renewal
 * Sets archived_at = NULL
 * @param {string} id - UUID
 * @returns {Promise<void>}
 */
export async function unarchiveRenewal(id) {
    const { error } = await supabase
        .from('renewals')
        .update({ archived_at: null })
        .eq('id', id);

    if (error) throw error;
    createAuditEntry(id, 'unarchive', null);
}

/**
 * Restore a renewal from trash
 * Sets is_active = true and deleted_at = null
 * @param {string} id - UUID
 * @returns {Promise<Object>}
 */
export async function restoreRenewal(id) {
    const { data, error } = await supabase
        .from('renewals')
        .update({ is_active: true, deleted_at: null })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    // Audit: log restore
    createAuditEntry(id, 'restore', null);

    return data;
}

/**
 * Permanently delete a renewal (hard delete)
 * @param {string} id - UUID
 * @returns {Promise<void>}
 */
export async function hardDeleteRenewal(id) {
    const { error } = await supabase
        .from('renewals')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

/**
 * Empty trash — permanently delete all trashed renewals
 * @returns {Promise<number>} Number of purged items
 */
export async function emptyTrash() {
    const { data, error } = await supabase
        .from('renewals')
        .delete()
        .eq('is_active', false)
        .not('deleted_at', 'is', null)
        .select('id');

    if (error) throw error;
    return data?.length || 0;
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
 * BUG-03: Validate required fields and sanitize data before import
 * @param {Array} renewals - Array of renewal objects
 * @returns {Promise<number>} Number of imported records
 */
const IMPORT_ALLOWED_FIELDS = ['id', 'name', 'type', 'customer', 'provider', 'expiry_date', 'cost', 'renewal_period', 'purchase_date', 'notes', 'is_active', 'deleted_at', 'created_at', 'updated_at'];

export async function importRenewals(renewals) {
    if (!renewals?.length) return 0;

    // Validate and sanitize each renewal
    const validated = [];
    for (const r of renewals) {
        // Required fields check
        if (!r.name || !r.type || !r.expiry_date) {
            console.warn('[importRenewals] Skipping invalid item:', r.name || 'unnamed');
            continue;
        }

        // Only keep allowed fields (prevent mass assignment)
        const clean = {};
        for (const key of IMPORT_ALLOWED_FIELDS) {
            if (r[key] !== undefined) {
                clean[key] = r[key];
            }
        }
        validated.push(clean);
    }

    if (validated.length === 0) return 0;

    const { data, error } = await supabase
        .from('renewals')
        .upsert(validated, { onConflict: 'id' })
        .select();

    if (error) throw error;

    // Audit: log import
    createAuditEntry(null, 'import', { count: data.length });

    return data.length;
}
