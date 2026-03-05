/**
 * API Route: /api/auth/login-log
 * Methods: POST (log login attempt), GET (fetch login history), PUT (SMTP test)
 * POST body: { email, status, user_agent, device_info }
 * GET returns: recent login logs for authenticated user
 * PUT: send test email via SMTP (auth required)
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

            // Check if SMTP alerts are enabled in settings
            if (is_new_device && status === 'success') {
                const { data: smtpSetting } = await supabase
                    .from('settings')
                    .select('value')
                    .eq('key', 'smtp_enabled')
                    .maybeSingle();
                const smtpEnabled = smtpSetting?.value === true;

                if (smtpEnabled) {
                    sendNewDeviceAlert(email, {
                        ip_address,
                        device_info: device_info || 'Unknown',
                        time: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
                    }).catch(err => console.warn('[login-log] Email alert failed:', err.message));
                } else {
                    console.log('[login-log] SMTP alerts disabled, skipping email for new device');
                }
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

    // === PUT — Send SMTP test email (auth required) ===
    if (req.method === 'PUT') {
        const user = await verifyAuth(req);
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        try {
            // Read SMTP credentials from DB first, fallback to env vars
            let SMTP_USER = process.env.SMTP_USER;
            let SMTP_PASS = process.env.SMTP_PASS;

            try {
                const { data: smtpCreds } = await supabase
                    .from('settings')
                    .select('value')
                    .eq('key', 'smtp_credentials')
                    .maybeSingle();
                if (smtpCreds?.value?.smtp_user && smtpCreds?.value?.smtp_pass) {
                    SMTP_USER = smtpCreds.value.smtp_user;
                    SMTP_PASS = smtpCreds.value.smtp_pass;
                }
            } catch (e) {
                console.warn('[smtp-test] Failed to read SMTP from DB:', e.message);
            }

            if (!SMTP_USER || !SMTP_PASS) {
                return res.status(400).json({
                    error: 'SMTP chưa được cấu hình. Vui lòng nhập Email Gmail và App Password.',
                });
            }

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user: SMTP_USER, pass: SMTP_PASS },
            });

            const time = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

            await transporter.sendMail({
                from: `Renewal Reminder <${SMTP_USER}>`,
                to: user.email,
                subject: 'Test SMTP - Renewal Reminder',
                html: `
                    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
                        <div style="text-align: center; margin-bottom: 24px;">
                            <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(16,185,129,0.1); display: inline-flex; align-items: center; justify-content: center;">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                            </div>
                        </div>
                        <h2 style="text-align: center; color: #1a1a2e; font-size: 20px; margin: 0 0 8px;">SMTP hoạt động tốt!</h2>
                        <p style="text-align: center; color: #6b7280; font-size: 14px; margin: 0 0 24px;">Đây là email thử để xác nhận cấu hình SMTP đã chính xác.</p>
                        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 24px;">
                            <p style="margin: 0; color: #065f46; font-size: 14px;">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                Gửi lúc: <strong>${time}</strong>
                            </p>
                            <p style="margin: 4px 0 0; color: #065f46; font-size: 13px;">
                                Từ: <strong>${SMTP_USER}</strong>
                            </p>
                        </div>
                        <div style="text-align: center; padding-top: 16px; border-top: 1px solid #e5e7eb;">
                            <p style="color: #9ca3af; font-size: 11px; margin: 0;">Renewal Reminder — Quản lý gia hạn dịch vụ</p>
                        </div>
                    </div>
                `,
            });

            console.log(`[smtp-test] Test email sent to ${user.email} from ${SMTP_USER}`);
            return res.json({ success: true, message: `Email thử đã gửi tới ${user.email}` });

        } catch (err) {
            console.error('[smtp-test] Error:', err.message);
            const msg = err.message.includes('Invalid login')
                ? 'Đăng nhập SMTP thất bại. Kiểm tra lại Email và App Password.'
                : err.message.includes('EAUTH')
                    ? 'Xác thực SMTP thất bại. App Password có thể không đúng.'
                    : `Gửi thất bại: ${err.message}`;
            return res.status(500).json({ error: msg });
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
    // Try reading SMTP credentials from DB first, fallback to env vars
    let SMTP_USER = process.env.SMTP_USER;
    let SMTP_PASS = process.env.SMTP_PASS;

    try {
        const { data: smtpCreds } = await supabase
            .from('settings')
            .select('value')
            .eq('key', 'smtp_credentials')
            .maybeSingle();
        if (smtpCreds?.value?.smtp_user && smtpCreds?.value?.smtp_pass) {
            SMTP_USER = smtpCreds.value.smtp_user;
            SMTP_PASS = smtpCreds.value.smtp_pass;
        }
    } catch (e) {
        console.warn('[login-log] Failed to read SMTP from DB, using env vars:', e.message);
    }

    if (!SMTP_USER || !SMTP_PASS) {
        console.warn('[login-log] SMTP_USER/SMTP_PASS not configured, skipping email alert');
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
                <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(245,158,11,0.1); display: inline-flex; align-items: center; justify-content: center;">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
            </div>
            <h2 style="text-align: center; color: #1a1a2e; font-size: 20px; margin: 0 0 8px;">Đăng nhập từ thiết bị mới</h2>
            <p style="text-align: center; color: #6b7280; font-size: 14px; margin: 0 0 24px;">Chúng tôi phát hiện tài khoản của bạn vừa đăng nhập từ một thiết bị mới.</p>
            <div style="background: #f9fafb; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>Email</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${toEmail}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg>Thiết bị</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${device_info}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>Địa chỉ IP</td>
                        <td style="padding: 8px 0; color: #1a1a2e; font-size: 13px; font-weight: 600; text-align: right;">${ip_address}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #6b7280; font-size: 13px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>Thời gian</td>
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
        subject: 'Cảnh báo: Đăng nhập từ thiết bị mới - Renewal Reminder',
        html: htmlContent,
    });

    console.log(`[login-log] New device alert email sent to ${toEmail}`);
}

export default handler;
