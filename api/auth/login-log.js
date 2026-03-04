/**
 * API Route: /api/auth/login-log
 * Methods: POST (log login attempt), GET (fetch login history)
 * POST body: { email, status, user_agent, device_info }
 * GET returns: recent login logs for authenticated user
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import { setCorsHeaders, verifyAuth } from '../_middleware/auth.js';
import nodemailer from 'nodemailer';

async function handler(req, res) {
    setCorsHeaders(req, res);
    if (req.method === 'OPTIONS') return res.status(200).end();

    // === POST — Log a login attempt (no auth required, called during login) ===
    if (req.method === 'POST') {
        try {
            const { email, status, user_agent, device_info } = req.body || {};

            if (!email || !status) {
                return res.status(400).json({ data: null, error: 'email and status required' });
            }

            // Get IP from headers (Vercel/proxy provides these)
            const ip_address = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
                || req.headers['x-real-ip']
                || req.socket?.remoteAddress
                || 'unknown';

            // Check if this is a new device (IP + user_agent combo not seen before)
            let is_new_device = false;
            if (status === 'success') {
                const { data: existing } = await supabase
                    .from('login_logs')
                    .select('id')
                    .eq('email', email)
                    .eq('status', 'success')
                    .eq('ip_address', ip_address)
                    .ilike('user_agent', user_agent || '')
                    .limit(1);

                is_new_device = !existing || existing.length === 0;
            }

            // Insert log entry
            const { data, error } = await supabase
                .from('login_logs')
                .insert([{
                    email,
                    status,
                    ip_address,
                    user_agent: user_agent || null,
                    device_info: device_info || null,
                    is_new_device,
                }])
                .select()
                .single();

            if (error) {
                console.warn('[login-log] Insert failed:', error.message);
                return res.json({ data: null, is_new_device, error: null });
            }

            // Send email alert for new device login
            if (is_new_device && status === 'success') {
                sendNewDeviceAlert(email, {
                    ip_address,
                    device_info: device_info || 'Unknown',
                    time: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
                }).catch(err => console.warn('[login-log] Email alert failed:', err.message));
            }

            return res.json({ data, is_new_device, error: null });
        } catch (err) {
            console.error('[login-log] POST error:', err.message);
            return res.status(500).json({ data: null, error: 'Server error' });
        }
    }

    // === GET — Fetch login history (auth required) ===
    if (req.method === 'GET') {
        const user = await verifyAuth(req);
        if (!user) {
            return res.status(401).json({ data: null, error: 'Unauthorized' });
        }

        try {
            const limit = Math.min(parseInt(req.query?.limit) || 20, 50);

            const { data, error } = await supabase
                .from('login_logs')
                .select('*')
                .eq('email', user.email)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;

            return res.json({ data: data || [], error: null });
        } catch (err) {
            console.error('[login-log] GET error:', err.message);
            return res.status(500).json({ data: null, error: 'Server error' });
        }
    }

    return res.status(405).json({ data: null, error: 'Method not allowed' });
}

/**
 * Send email alert when new device login is detected
 * Uses nodemailer + Gmail SMTP
 * @param {string} toEmail - Recipient email (= login email)
 * @param {Object} details - { ip_address, device_info, time }
 */
async function sendNewDeviceAlert(toEmail, { ip_address, device_info, time }) {
    const SMTP_USER = process.env.SMTP_USER;
    const SMTP_PASS = process.env.SMTP_PASS;

    if (!SMTP_USER || !SMTP_PASS) {
        console.warn('[login-log] SMTP_USER/SMTP_PASS not set, skipping email alert');
        return;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });

    const htmlContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
            <div style="text-align: center; margin-bottom: 24px;">
                <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(245,158,11,0.1); display: inline-flex; align-items: center; justify-content: center; font-size: 28px;">
                    ⚠️
                </div>
            </div>
            <h2 style="text-align: center; color: #1a1a2e; font-size: 20px; margin: 0 0 8px;">Đăng nhập từ thiết bị mới</h2>
            <p style="text-align: center; color: #6b7280; font-size: 14px; margin: 0 0 24px;">Chúng tôi phát hiện tài khoản của bạn vừa đăng nhập từ một thiết bị mới.</p>
            <div style="background: #f9fafb; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">📧 Email</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${toEmail}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">💻 Thiết bị</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${device_info}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">🌐 Địa chỉ IP</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${ip_address}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;">🕐 Thời gian</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${time}</td>
                    </tr>
                </table>
            </div>
            <p style="color: #6b7280; font-size: 13px; line-height: 1.6; margin: 0 0 16px;">
                Nếu đây là bạn, bạn có thể bỏ qua email này.<br>
                Nếu không phải bạn, hãy <strong>đổi mật khẩu ngay lập tức</strong> để bảo vệ tài khoản.
            </p>
            <div style="text-align: center; padding-top: 16px; border-top: 1px solid #e5e7eb;">
                <p style="color: #9ca3af; font-size: 11px; margin: 0;">Renewal Reminder — Quản lý gia hạn dịch vụ</p>
            </div>
        </div>
    `;

    await transporter.sendMail({
        from: `Renewal Reminder <${SMTP_USER}>`,
        to: toEmail,
        subject: '⚠️ Cảnh báo: Đăng nhập từ thiết bị mới - Renewal Reminder',
        html: htmlContent,
    });

    console.log(`[login-log] New device alert email sent to ${toEmail}`);
}

export default handler;
