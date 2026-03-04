/**
 * API Route: /api/auth/change-password
 * Method: POST
 * Body: { currentPassword, newPassword }
 * Requires: valid JWT token
 *
 * SEC-04: Requires current password verification before changing.
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import { requireAuth } from '../_middleware/auth.js';

async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ data: null, error: 'Method not allowed' });
    }

    try {
        const { currentPassword, newPassword } = req.body;

        // SEC-04: Require current password
        if (!currentPassword) {
            return res.status(400).json({
                data: null,
                error: 'Vui lòng nhập mật khẩu hiện tại'
            });
        }

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({
                data: null,
                error: 'Mật khẩu mới phải có ít nhất 6 ký tự'
            });
        }

        // Verify current password by attempting sign-in
        const { error: verifyError } = await supabase.auth.signInWithPassword({
            email: req.user.email,
            password: currentPassword,
        });

        if (verifyError) {
            return res.status(400).json({
                data: null,
                error: 'Mật khẩu hiện tại không đúng'
            });
        }

        // Use admin API to update user password
        const { error } = await supabase.auth.admin.updateUserById(
            req.user.id,
            { password: newPassword }
        );

        if (error) {
            console.error('[api/auth/change-password]', error.message);
            return res.status(400).json({ data: null, error: 'Không thể đổi mật khẩu' });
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
