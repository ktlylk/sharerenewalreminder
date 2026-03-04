/**
 * API Route: /api/renewals
 * Methods: GET, POST, PUT, DELETE
 * Protected by JWT auth middleware
 */
import { supabase } from './_lib/supabaseAdmin.js';
import { requireAuth } from './_middleware/auth.js';

// UUID format: 8-4-4-4-12 hex chars
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function handler(req, res) {

    try {
        switch (req.method) {
            case 'GET':
                return await handleGet(req, res);
            case 'POST':
                return await handlePost(req, res);
            case 'PUT':
                return await handlePut(req, res);
            case 'DELETE':
                return await handleDelete(req, res);
            default:
                return res.status(405).json({ data: null, error: 'Method not allowed' });
        }
    } catch (err) {
        console.error('[api/renewals]', err.message);
        return res.status(500).json({ data: null, error: 'Đã xảy ra lỗi server' });
    }
}

export default requireAuth(handler);

/**
 * GET /api/renewals — list all active renewals
 * GET /api/renewals?id=xxx — get single renewal
 * GET /api/renewals?trash=true — list trashed renewals
 */
async function handleGet(req, res) {
    const { id, trash } = req.query;

    if (id) {
        // SEC-06: Validate UUID format
        if (!UUID_REGEX.test(id)) {
            return res.status(400).json({ data: null, error: 'Invalid id format' });
        }
        const { data, error } = await supabase
            .from('renewals')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return res.json({ data, error: null });
    }

    // List trashed items
    if (trash === 'true') {
        const { data, error } = await supabase
            .from('renewals')
            .select('*')
            .eq('is_active', false)
            .not('deleted_at', 'is', null)
            .order('deleted_at', { ascending: false });

        if (error) throw error;
        return res.json({ data, error: null });
    }

    const { data, error } = await supabase
        .from('renewals')
        .select('*')
        .eq('is_active', true)
        .order('expiry_date', { ascending: true });

    if (error) throw error;
    return res.json({ data, error: null });
}

/**
 * POST /api/renewals — create new renewal
 * Body: { name, type, customer?, provider?, expiry_date, cost?, renewal_period?, notes? }
 */
async function handlePost(req, res) {
    const { name, type, customer, provider, expiry_date, cost, renewal_period, notes } = req.body;

    if (!name || !type || !expiry_date) {
        return res.status(400).json({ data: null, error: 'Missing required fields: name, type, expiry_date' });
    }

    const { data, error } = await supabase
        .from('renewals')
        .insert([{ name, type, customer, provider, expiry_date, cost, renewal_period, notes }])
        .select()
        .single();

    if (error) throw error;
    return res.status(201).json({ data, error: null });
}

/**
 * PUT /api/renewals?id=xxx — update renewal
 * Body: partial renewal fields (whitelisted)
 */
const ALLOWED_UPDATE_FIELDS = ['name', 'type', 'customer', 'provider', 'expiry_date', 'cost', 'renewal_period', 'purchase_date', 'notes', 'is_active', 'deleted_at'];

async function handlePut(req, res) {
    const { id } = req.query;

    if (!id) {
        return res.status(400).json({ data: null, error: 'Missing id query parameter' });
    }

    // SEC-06: Validate UUID format
    if (!UUID_REGEX.test(id)) {
        return res.status(400).json({ data: null, error: 'Invalid id format' });
    }

    // Whitelist allowed fields to prevent mass assignment
    const updates = {};
    for (const key of ALLOWED_UPDATE_FIELDS) {
        if (req.body[key] !== undefined) {
            updates[key] = req.body[key];
        }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ data: null, error: 'No valid fields to update' });
    }

    const { data, error } = await supabase
        .from('renewals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return res.json({ data, error: null });
}

/**
 * DELETE /api/renewals?id=xxx — soft delete (move to trash)
 * DELETE /api/renewals?id=xxx&permanent=true — hard delete (permanent)
 * DELETE /api/renewals?emptyTrash=true — hard delete all trashed items
 */
async function handleDelete(req, res) {
    const { id, permanent, emptyTrash } = req.query;

    // Empty trash — hard delete all trashed items
    if (emptyTrash === 'true') {
        const { data, error } = await supabase
            .from('renewals')
            .delete()
            .eq('is_active', false)
            .not('deleted_at', 'is', null)
            .select('id');

        if (error) throw error;
        return res.json({ data: { purged: data?.length || 0 }, error: null });
    }

    if (!id) {
        return res.status(400).json({ data: null, error: 'Missing id query parameter' });
    }

    // SEC-06: Validate UUID format
    if (!UUID_REGEX.test(id)) {
        return res.status(400).json({ data: null, error: 'Invalid id format' });
    }

    // Permanent delete — hard delete single item
    if (permanent === 'true') {
        const { error } = await supabase
            .from('renewals')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return res.json({ data: { id, permanentlyDeleted: true }, error: null });
    }

    // BUG-02: Verify item is currently active before soft-deleting
    const { error } = await supabase
        .from('renewals')
        .update({ is_active: false, deleted_at: new Date().toISOString() })
        .eq('id', id)
        .eq('is_active', true);

    if (error) throw error;
    return res.json({ data: { id, deleted: true }, error: null });
}
