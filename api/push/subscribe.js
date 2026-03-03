/**
 * API Route: /api/push/subscribe
 * Methods: POST, DELETE
 * Manages Web Push subscriptions
 */
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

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
        return res.status(500).json({ data: null, error: err.message });
    }
}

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
