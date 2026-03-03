/**
 * API Route: /api/auth/change-email
 * Method: POST
 * Body: { newEmail }
 * Requires: valid JWT token
 * 
 * Supabase sends verification email to the NEW address.
 * Email only changes after user clicks the verification link.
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
        const { newEmail } = req.body;

        if (!newEmail || !newEmail.includes('@')) {
            return res.status(400).json({
                data: null,
                error: 'Email mới không hợp lệ'
            });
        }

        // Check if new email is same as current
        if (newEmail === req.user.email) {
            return res.status(400).json({
                data: null,
                error: 'Email mới trùng với email hiện tại'
            });
        }

        // Use admin API to update email
        // Supabase will send verification to new email
        const { error } = await supabase.auth.admin.updateUserById(
            req.user.id,
            { email: newEmail }
        );

        if (error) {
            console.error('[api/auth/change-email]', error.message);
            return res.status(400).json({ data: null, error: error.message });
        }

        return res.json({
            data: {
                success: true,
                message: `Link xác minh đã được gửi tới ${newEmail}. Kiểm tra hộp thư để hoàn tất.`
            },
            error: null
        });
    } catch (err) {
        console.error('[api/auth/change-email]', err.message);
        return res.status(500).json({
            data: null,
            error: 'Đã xảy ra lỗi, vui lòng thử lại'
        });
    }
}

export default requireAuth(handler);
