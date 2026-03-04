/**
 * API Route: /api/push/subscribe
 * Methods: POST, DELETE
 * Manages Web Push subscriptions
 * Protected by JWT auth middleware
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import { requireAuth } from '../_middleware/auth.js';

async function handler(req, res) {
    try {
        switch (req.method) {
            case 'POST':
                return await handleSubscribe(req, res);
            case 'DELETE':
                return await handleUnsubscribe(req, res);
            default:
                return res.status(405).json({ data: null, error: 'Method not allowed' });
        }
    } catch (err) {
        console.error('[api/push/subscribe]', err.message);
        return res.status(500).json({ data: null, error: 'Đã xảy ra lỗi server' });
    }
}

export default requireAuth(handler);

/**
 * POST /api/push/subscribe — Save push subscription
 * Body: { endpoint, keys_p256dh, keys_auth }
 */
async function handleSubscribe(req, res) {
    const { endpoint, keys_p256dh, keys_auth } = req.body;

    if (!endpoint || !keys_p256dh || !keys_auth) {
        return res.status(400).json({
            data: null,
            error: 'Missing required fields: endpoint, keys_p256dh, keys_auth',
        });
    }

    const { data, error } = await supabase
        .from('push_subscriptions')
        .upsert(
            { endpoint, keys_p256dh, keys_auth },
            { onConflict: 'endpoint' }
        )
        .select()
        .single();

    if (error) throw error;

    console.log('[push/subscribe] Saved subscription:', endpoint.slice(0, 50));
    return res.json({ data, error: null });
}

/**
 * DELETE /api/push/subscribe — Remove push subscription
 * Body: { endpoint }
 */
async function handleUnsubscribe(req, res) {
    const { endpoint } = req.body;

    if (!endpoint) {
        return res.status(400).json({
            data: null,
            error: 'Missing endpoint field',
        });
    }

    const { error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('endpoint', endpoint);

    if (error) throw error;

    console.log('[push/subscribe] Removed subscription:', endpoint.slice(0, 50));
    return res.json({ data: { ok: true }, error: null });
}
