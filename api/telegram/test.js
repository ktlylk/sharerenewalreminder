/**
 * API Route: /api/telegram/test
 * Method: POST
 * Send a test message to verify Telegram bot configuration
 */
import { sendTestMessage } from '../lib/telegram.js';

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'POST') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    try {
        const { bot_token, chat_id } = req.body;

        if (!bot_token || !chat_id) {
            return res.status(400).json({
                data: null,
                error: 'Missing bot_token or chat_id',
            });
        }

        const result = await sendTestMessage(bot_token, chat_id);
        return res.json({ data: { ok: true, message_id: result.result?.message_id }, error: null });
    } catch (err) {
        console.error('[api/telegram/test]', err.message);
        return res.status(400).json({ data: null, error: err.message });
    }
}
