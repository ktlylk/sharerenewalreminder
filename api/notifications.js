/**
 * API: /api/notifications
 * GET  — Fetch notification list (latest 50) + unread count
 * PATCH — Mark notification(s) as read
 * DELETE — Dismiss (delete) notification(s)
 * Protected by JWT auth middleware
 */
import { supabase } from './_lib/supabaseAdmin.js';
import { requireAuth } from './_middleware/auth.js';

async function handler(req, res) {
    try {
        if (req.method === 'GET') {
            return await handleGet(req, res);
        } else if (req.method === 'PATCH') {
            return await handlePatch(req, res);
        } else if (req.method === 'DELETE') {
            return await handleDelete(req, res);
        }
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (err) {
        console.error('[notifications] Error:', err.message);
        return res.status(500).json({ error: 'Đã xảy ra lỗi server' });
    }
}

export default requireAuth(handler);

/**
 * GET /api/notifications?limit=50
 * Returns: { notifications: [...], unreadCount: number }
 */
async function handleGet(req, res) {
    const limit = Math.min(parseInt(req.query?.limit) || 50, 100);

    // Fetch notifications with renewal info
    const { data: notifications, error } = await supabase
        .from('notification_log')
        .select(`
            id,
            renewal_id,
            channel,
            level,
            sent_at,
            is_read,
            read_at,
            renewals:renewal_id (
                name,
                type,
                customer,
                expiry_date
            )
        `)
        .order('sent_at', { ascending: false })
        .limit(limit);

    if (error) throw error;

    // Count unread
    const { count: unreadCount, error: countErr } = await supabase
        .from('notification_log')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false);

    if (countErr) throw countErr;

    // Flatten renewal data
    const items = (notifications || []).map((n) => ({
        id: n.id,
        renewal_id: n.renewal_id,
        channel: n.channel,
        level: n.level,
        sent_at: n.sent_at,
        is_read: n.is_read ?? false,
        read_at: n.read_at,
        name: n.renewals?.name || 'Đã xóa',
        type: n.renewals?.type || 'other',
        customer: n.renewals?.customer || '',
        expiry_date: n.renewals?.expiry_date || null,
    }));

    // Deduplicate: group by renewal_id + level, keep latest per group
    const seen = new Map();
    for (const item of items) {
        const key = `${item.renewal_id}:${item.level}`;
        if (!seen.has(key)) {
            seen.set(key, item);
        }
    }

    return res.status(200).json({
        notifications: Array.from(seen.values()),
        unreadCount: unreadCount || 0,
    });
}

/**
 * PATCH /api/notifications
 * Body: { id: "uuid" } — mark one as read
 * Body: { all: true } — mark all as read
 */
async function handlePatch(req, res) {
    const { id, all } = req.body || {};
    const now = new Date().toISOString();

    if (all) {
        const { error } = await supabase
            .from('notification_log')
            .update({ is_read: true, read_at: now })
            .eq('is_read', false);

        if (error) throw error;
        return res.status(200).json({ success: true, marked: 'all' });
    }

    if (id) {
        const { error } = await supabase
            .from('notification_log')
            .update({ is_read: true, read_at: now })
            .eq('id', id);

        if (error) throw error;
        return res.status(200).json({ success: true, marked: id });
    }

    return res.status(400).json({ error: 'Missing id or all parameter' });
}

/**
 * DELETE /api/notifications
 * Body: { id: "uuid" } — dismiss one notification
 * Body: { all: true } — dismiss (clear) all notifications
 */
async function handleDelete(req, res) {
    const { id, all } = req.body || {};

    if (all) {
        const { error } = await supabase
            .from('notification_log')
            .delete()
            .not('id', 'is', null); // delete all rows

        if (error) throw error;
        return res.status(200).json({ success: true, dismissed: 'all' });
    }

    if (id) {
        const { error } = await supabase
            .from('notification_log')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return res.status(200).json({ success: true, dismissed: id });
    }

    return res.status(400).json({ error: 'Missing id or all parameter' });
}
