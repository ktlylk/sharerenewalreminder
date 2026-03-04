/**
 * API Route: /api/telegram/test
 * Method: POST
 * Send a test message to verify Telegram bot configuration
 * Protected by JWT auth middleware
 *
 * SEC-03: bot_token is read from DB settings, NOT from client body.
 * Client only needs to be authenticated — no sensitive data in request.
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import { requireAuth } from '../_middleware/auth.js';
import { sendTestMessage } from '../_lib/telegram.js';

async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    try {
        // Read telegram settings from DB (never from client body)
        const { data: settingsRows } = await supabase
            .from('settings')
            .select('key, value')
            .eq('key', 'telegram');

        const telegramSettings = settingsRows?.[0]?.value;

        if (!telegramSettings?.bot_token || !telegramSettings?.chat_id) {
            return res.status(400).json({
                data: null,
                error: 'Telegram chưa được cấu hình. Vui lòng cập nhật trong Settings.',
            });
        }

        const result = await sendTestMessage(telegramSettings.bot_token, telegramSettings.chat_id);
        return res.json({ data: { ok: true, message_id: result.result?.message_id }, error: null });
    } catch (err) {
        console.error('[api/telegram/test]', err.message);
        return res.status(400).json({ data: null, error: 'Gửi tin nhắn test thất bại' });
    }
}

export default requireAuth(handler);
