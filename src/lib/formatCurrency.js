/**
 * Currency formatting — VND with vi-VN locale
 */

const formatter = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
});

/**
 * Format an amount as VND
 * @param {number} amount - Integer VND amount
 * @returns {string} e.g. "1.200.000 ₫"
 */
export function formatVND(amount) {
    if (amount === null || amount === undefined) return '0 ₫';
    return formatter.format(amount);
}

/**
 * Format amount as compact (short) VND
 * @param {number} amount
 * @returns {string} e.g. "1.2M", "500K"
 */
export function formatVNDCompact(amount) {
    if (!amount) return '0 ₫';
    if (amount >= 1_000_000_000) {
        return `${(amount / 1_000_000_000).toFixed(1)}B ₫`;
    }
    if (amount >= 1_000_000) {
        return `${(amount / 1_000_000).toFixed(1)}M ₫`;
    }
    if (amount >= 1_000) {
        return `${(amount / 1_000).toFixed(0)}K ₫`;
    }
    return `${amount} ₫`;
}
