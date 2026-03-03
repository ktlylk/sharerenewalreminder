/**
 * API Route: /api/auth/change-password
 * Method: POST
 * Body: { newPassword }
 * Requires: valid JWT token
 */
import { createClient } from '@supabase/supabase-js';
import { requireAuth, setCorsHeaders } from '../_middleware/auth.js';

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
);

async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    try {
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({
                data: null,
                error: 'Mật khẩu mới phải có ít nhất 6 ký tự'
            });
        }

        // Use admin API to update user password
        const { error } = await supabase.auth.admin.updateUserById(
            req.user.id,
            { password: newPassword }
        );

        if (error) {
            console.error('[api/auth/change-password]', error.message);
            return res.status(400).json({ data: null, error: error.message });
        }

        return res.json({ data: { success: true }, error: null });
    } catch (err) {
        console.error('[api/auth/change-password]', err.message);
        return res.status(500).json({
            data: null,
            error: 'Đã xảy ra lỗi, vui lòng thử lại'
        });
    }
}

export default requireAuth(handler);
