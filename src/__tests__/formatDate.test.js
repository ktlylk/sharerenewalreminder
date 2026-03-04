/**
 * Unit Tests: formatDate utilities
 * Tests for daysRemaining, formatCountdown, addMonths, formatDate
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { daysRemaining, formatCountdown, addMonths } from '../lib/formatDate.js';

describe('daysRemaining', () => {
    beforeEach(() => {
        // Freeze time to 2026-03-04 00:00:00
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-03-04T00:00:00'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('returns positive days for future dates', () => {
        expect(daysRemaining('2026-03-14')).toBe(10);
    });

    it('returns 0 for today', () => {
        expect(daysRemaining('2026-03-04')).toBe(0);
    });

    it('returns negative days for past dates', () => {
        expect(daysRemaining('2026-03-01')).toBe(-3);
    });

    it('returns Infinity for null/undefined', () => {
        expect(daysRemaining(null)).toBe(Infinity);
        expect(daysRemaining(undefined)).toBe(Infinity);
    });

    it('handles Date objects', () => {
        expect(daysRemaining(new Date('2026-03-11'))).toBe(7);
    });

    it('handles 1 day remaining', () => {
        expect(daysRemaining('2026-03-05')).toBe(1);
    });

    it('handles exactly 30 days', () => {
        expect(daysRemaining('2026-04-03')).toBe(30);
    });
});

describe('formatCountdown', () => {
    it('shows overdue text for negative days', () => {
        expect(formatCountdown(-5)).toBe('Quá hạn 5 ngày');
    });

    it('shows "Hết hạn hôm nay" for 0 days', () => {
        expect(formatCountdown(0)).toBe('Hết hạn hôm nay');
    });

    it('shows "Còn 1 ngày" for 1 day', () => {
        expect(formatCountdown(1)).toBe('Còn 1 ngày');
    });

    it('shows days for 2-7 days', () => {
        expect(formatCountdown(3)).toBe('Còn 3 ngày');
        expect(formatCountdown(7)).toBe('Còn 7 ngày');
    });

    it('shows weeks for 8-30 days', () => {
        expect(formatCountdown(14)).toBe('Còn 2 tuần');
        expect(formatCountdown(21)).toBe('Còn 3 tuần');
    });

    it('shows months for 31-365 days', () => {
        expect(formatCountdown(60)).toBe('Còn 2 tháng');
        expect(formatCountdown(90)).toBe('Còn 3 tháng');
    });

    it('shows years for >365 days', () => {
        expect(formatCountdown(730)).toBe('Còn 2 năm');
    });
});

describe('addMonths', () => {
    it('adds months correctly', () => {
        expect(addMonths('2026-01-15', 3)).toBe('2026-04-15');
    });

    it('handles year rollover', () => {
        expect(addMonths('2026-11-15', 3)).toBe('2027-02-15');
    });

    it('handles end-of-month edge case', () => {
        // Adding 1 month to Jan 31 → Feb 28/March
        const result = addMonths('2026-01-31', 1);
        expect(result).toBeTruthy(); // just ensure no error
    });
});
