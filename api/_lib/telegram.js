/**
 * Telegram Bot utility — message sending and formatting
 * Uses Telegram Bot API HTTP interface
 */

const TELEGRAM_API = 'https://api.telegram.org/bot';

/**
 * Level emoji and label mapping for notification messages
 */
const LEVEL_CONFIG = {
    overdue:  { emoji: '⚠️', label: 'QUÁ HẠN' },
    '1day':   { emoji: '🔥', label: 'CÒN 1 NGÀY' },
    '3days':  { emoji: '⏰', label: 'CÒN 3 NGÀY' },
    '1week':  { emoji: '📢', label: 'CÒN 1 TUẦN' },
    '2weeks': { emoji: '📋', label: 'CÒN 2 TUẦN' },
    '1month': { emoji: '📅', label: 'CÒN 1 THÁNG' },
};

/**
 * Map service type to display text
 */
const TYPE_LABELS = {
    domain: 'Domain',
    hosting: 'Hosting',
    ssl: 'SSL',
    email: 'Email',
    storage: 'Storage',
    other: 'Khác',
};

/**
 * Send a message via Telegram Bot API
 * Supports optional inline keyboard buttons (reply_markup)
 * @param {string} botToken - Telegram bot token
 * @param {string} chatId - Target chat ID
 * @param {string} text - Message text (Markdown)
 * @param {Object} [options] - Extra options
 * @param {Object} [options.reply_markup] - Inline keyboard markup
 * @returns {Promise<Object>} Telegram API response
 */
export async function sendTelegramMessage(botToken, chatId, text, options = {}) {
    const url = `${TELEGRAM_API}${botToken}/sendMessage`;
    const body = JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
        ...options,
    });

    // Retry once on failure (network issues, rate limits)
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body,
            });

            const result = await response.json();

            if (!result.ok) {
                // Rate limited — wait and retry
                if (result.error_code === 429 && attempt === 1) {
                    const retryAfter = result.parameters?.retry_after || 2;
                    console.warn(`[Telegram] Rate limited, retrying in ${retryAfter}s...`);
                    await new Promise((r) => setTimeout(r, retryAfter * 1000));
                    continue;
                }
                throw new Error(result.description || 'Telegram API error');
            }

            return result;
        } catch (err) {
            if (attempt === 2 || err.message?.includes('Telegram API')) throw err;
            console.warn(`[Telegram] Attempt ${attempt} failed, retrying in 2s...`);
            await new Promise((r) => setTimeout(r, 2000));
        }
    }
}

/**
 * Build grouped renewal notification message for Telegram
 * Groups renewals by reminder level and formats as Markdown
 * Each item includes a deep link to the renewal detail page
 *
 * @param {Array} renewals - Array of { id, name, type, customer, expiry_date, cost, level, days }
 * @param {string} [appUrl] - App base URL for deep links (e.g. https://app.vercel.app)
 * @returns {string} Formatted Markdown message
 */
export function buildRenewalMessage(renewals, appUrl = '') {
    if (!renewals || renewals.length === 0) {
        return '✅ Không có dịch vụ nào cần chú ý hôm nay.';
    }

    // Clean appUrl — remove trailing slashes/whitespace
    const baseUrl = appUrl.replace(/\/+$/, '').trim();

    const today = new Date().toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });

    let message = `🔔 *THÔNG BÁO GIA HẠN* — ${today}\n\n`;

    // Group by level
    const groups = {};
    for (const r of renewals) {
        if (!groups[r.level]) groups[r.level] = [];
        groups[r.level].push(r);
    }

    // Priority order
    const levelOrder = ['overdue', '1day', '3days', '1week', '2weeks', '1month'];
    let totalCost = 0;

    for (const level of levelOrder) {
        const items = groups[level];
        if (!items || items.length === 0) continue;

        const config = LEVEL_CONFIG[level];
        message += `${config.emoji} *${config.label}:*\n`;

        for (const item of items) {
            const typeLabel = TYPE_LABELS[item.type] || item.type;
            const expiryStr = new Date(item.expiry_date).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            });

            // Service name with deep link if appUrl available
            if (baseUrl && item.id) {
                const detailUrl = `${baseUrl}/renewal/${item.id.trim()}`;
                message += `• [${item.name}](${detailUrl}) (${typeLabel})`;
            } else {
                message += `• \`${item.name}\` (${typeLabel})`;
            }
            if (item.customer) message += ` — KH: ${item.customer}`;
            message += '\n';
            message += `  Hết hạn: ${expiryStr}`;

            if (level === 'overdue') {
                message += ` — _Quá ${Math.abs(item.days)} ngày!_`;
            }
            message += '\n';

            if (item.cost > 0) {
                const costStr = new Intl.NumberFormat('vi-VN').format(item.cost);
                message += `  💰 Chi phí: ${costStr}đ\n`;
                totalCost += item.cost;
            }
        }
        message += '\n';
    }

    // Summary footer
    message += '━━━━━━━━━━━━━━━\n';
    const totalItems = renewals.length;
    const costStr = new Intl.NumberFormat('vi-VN').format(totalCost);
    message += `📋 *Tổng:* ${totalItems} mục`;
    if (totalCost > 0) {
        message += ` | 💰 *Chi phí:* ${costStr}đ`;
    }

    // Footer link to dashboard
    if (baseUrl) {
        message += `\n\n🔗 [Mở Dashboard](${baseUrl})`;
    }

    return message;
}

/**
 * Build inline keyboard buttons for individual renewals
 * Creates a "Xem chi tiết" button for each renewal
 * 
 * Note: Telegram limits inline keyboards to 100 buttons max
 * and message length to 4096 chars
 *
 * @param {Array} renewals - Array of { id, name, type }
 * @param {string} appUrl - App base URL
 * @returns {Object} reply_markup for sendMessage
 */
export function buildRenewalButtons(renewals, appUrl) {
    // Clean appUrl
    const baseUrl = (appUrl || '').replace(/\/+$/, '').trim();

    // Telegram requires HTTPS for inline keyboard button URLs
    if (!baseUrl || !baseUrl.startsWith('https://') || !renewals || renewals.length === 0) return null;

    // Limit to top 10 most urgent items to avoid button overload
    const topItems = renewals.slice(0, 10);

    const keyboard = topItems.map((item) => ([
        {
            text: `📌 ${item.name}`,
            url: `${baseUrl}/renewal/${item.id.trim()}`,
        },
    ]));

    return {
        inline_keyboard: keyboard,
    };
}

/**
 * Send a test message to verify Telegram bot configuration
 * @param {string} botToken
 * @param {string} chatId
 * @returns {Promise<Object>}
 */
export async function sendTestMessage(botToken, chatId) {
    const text = `✅ *Renewal Reminder — Test*\n\nKết nối Telegram Bot thành công!\n📅 ${new Date().toLocaleString('vi-VN')}`;
    return sendTelegramMessage(botToken, chatId, text);
}
