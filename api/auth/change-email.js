/**
 * API Route: /api/auth/change-email
 * Method: POST
 * Body: { newEmail }
 * Requires: valid JWT token
 * 
 * Supabase sends verification email to the NEW address.
 * Email only changes after user clicks the verification link.
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import { requireAuth } from '../_middleware/auth.js';

// SEC-07: Proper email validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    try {
        const { newEmail } = req.body;

        if (!newEmail || !EMAIL_REGEX.test(newEmail)) {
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
            return res.status(400).json({ data: null, error: 'Không thể thay đổi email' });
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
