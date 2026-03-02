/**
 * Date formatting utilities — vi-VN locale
 */

/**
 * Format a date string to dd/MM/yyyy
 * @param {string|Date} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

/**
 * Format a date string to dd/MM/yyyy HH:mm
 * @param {string|Date} dateStr
 * @returns {string}
 */
export function formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

/**
 * Calculate days remaining until expiry
 * @param {string|Date} expiryDate
 * @returns {number} positive = days left, negative = overdue
 */
export function daysRemaining(expiryDate) {
    if (!expiryDate) return Infinity;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);
    return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
}

/**
 * Format countdown text in Vietnamese
 * @param {number} days - from daysRemaining()
 * @returns {string}
 */
export function formatCountdown(days) {
    if (days < 0) return `Quá hạn ${Math.abs(days)} ngày`;
    if (days === 0) return 'Hết hạn hôm nay';
    if (days === 1) return 'Còn 1 ngày';
    if (days <= 7) return `Còn ${days} ngày`;
    if (days <= 30) {
        const weeks = Math.floor(days / 7);
        return `Còn ${weeks} tuần`;
    }
    if (days <= 365) {
        const months = Math.floor(days / 30);
        return `Còn ${months} tháng`;
    }
    const years = Math.floor(days / 365);
    return `Còn ${years} năm`;
}

/**
 * Get today's date as YYYY-MM-DD string for input[type=date]
 * @returns {string}
 */
export function todayISO() {
    return new Date().toISOString().split('T')[0];
}

/**
 * Add months to a date and return ISO string
 * @param {string|Date} dateStr
 * @param {number} months
 * @returns {string} YYYY-MM-DD
 */
export function addMonths(dateStr, months) {
    const d = new Date(dateStr);
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split('T')[0];
}
