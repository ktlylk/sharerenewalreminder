/**
 * API Route: /api/settings
 * Methods: GET, PUT
 */
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    try {
        switch (req.method) {
            case 'GET':
                return await handleGet(res);
            case 'PUT':
                return await handlePut(req, res);
            default:
                return res.status(405).json({ data: null, error: 'Method not allowed' });
        }
    } catch (err) {
        console.error('[api/settings]', err.message);
        return res.status(500).json({ data: null, error: err.message });
    }
}

/**
 * GET /api/settings — return all settings as object { key: value }
 */
async function handleGet(res) {
    const { data, error } = await supabase
        .from('settings')
        .select('key, value');

    if (error) throw error;

    // Convert array to key-value object
    const settings = {};
    for (const row of data) {
        settings[row.key] = row.value;
    }

    return res.json({ data: settings, error: null });
}

/**
 * PUT /api/settings — update a setting
 * Body: { key: string, value: any }
 */
async function handlePut(req, res) {
    const { key, value } = req.body;

    if (!key) {
        return res.status(400).json({ data: null, error: 'Missing key field' });
    }

    const { data, error } = await supabase
        .from('settings')
        .upsert({ key, value }, { onConflict: 'key' })
        .select()
        .single();

    if (error) throw error;
    return res.json({ data, error: null });
}
