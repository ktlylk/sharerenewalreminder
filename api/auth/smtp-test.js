/**
 * API Route: /api/auth/smtp-test
 * Method: POST (send test email via SMTP)
 * Requires auth. Reads SMTP credentials from DB first, falls back to env vars.
 * Sends a test email to the authenticated user's email.
 */
import { supabase } from '../_lib/supabaseAdmin.js';
import { setCorsHeaders, verifyAuth } from '../_middleware/auth.js';
import nodemailer from 'nodemailer';

async function handler(req, res) {
    setCorsHeaders(req, res);
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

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

export default handler;
