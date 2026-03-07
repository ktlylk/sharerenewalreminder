# Features — Renewal Reminder

## Overview

18 features for managing hosting, domain, and SSL renewals with automated multi-channel notifications.

## Core Features

### 1. Dashboard

Main page showing all renewals organized by urgency level.

- **Stat Cards**: Total items, overdue count, expiring soon (≤30 days), monthly cost
- **Urgency Grouping**: Overdue → 1 day → 3 days → 1 week → 2 weeks → 1 month → Safe
- **Pagination**: 10 items per page with group headers

### 2. CRUD Renewal

Add, edit, and delete hosting/domain/SSL entries.

- **Fields**: Name, type (domain/hosting/ssl/email/other), customer, provider, expiry date, cost (VND), renewal period, notes
- **Validation**: Required fields with localized error messages
- **Delete**: Soft delete → moves to Trash Bin (45-day grace period)

### 3. Search & Filter

- **Search**: By name, customer, provider (debounced 300ms)
- **Type Filter**: Multi-select chips for service types
- **Status Filter**: All, Overdue, Expiring Soon, Safe
- **Time Filter**: All / 1 month / 3 months / 6 months / 1 year / This year / Custom range
- **Sort**: By urgency, newest, last updated, name A-Z, highest cost
- **Persistence**: Filters saved to sessionStorage

### 4. Renewal Action

Perform renewal on a service with full history tracking.

- **Modal**: Enter renewal date, cost, period (months), notes
- **Auto-calculate**: New expiry date from current expiry + period
- **History**: Saves old/new expiry, cost, period to `renewal_history`
- **Reset**: Clears notification log for the item (re-enables alerts)

### 5. Renewal History

Timeline of all past renewals for each service.

- Table with: renewal date, old → new expiry, period, cost, notes
- Paginated (10 per page)
- Total spent calculation

### 6. Trash Bin

Soft delete with 45-day grace period before permanent deletion.

- **Restore**: Return item to dashboard
- **Permanent Delete**: Remove forever
- **Empty Trash**: Bulk permanent delete
- **Auto-Purge**: Cron job removes items older than 45 days

### 7. Archive

Store services that no longer need renewal tracking (different from Trash).

- Archive/Unarchive actions with confirmation dialog
- Filter chip to view archived items
- Tracked in audit log

## Notification System

### 8. Web Push Notifications (VAPID)

Automatic browser push notifications based on expiry proximity.

| Level | Condition | Repeat? |
|-------|-----------|---------|
| `1month` | ≤ 30 days | Once |
| `2weeks` | ≤ 14 days | Once |
| `1week` | ≤ 7 days | Once |
| `3days` | ≤ 3 days | Once |
| `1day` | ≤ 1 day | Once |
| `overdue` | < 0 days | Daily |

- Deduplication via `notification_log` table
- Click notification → opens app and navigates to the service

### 9. Telegram Bot

Parallel notification channel via Telegram Bot API.

- All expiring services grouped in one daily message
- Markdown formatting with urgency indicators
- Configure Bot Token & Chat ID in Settings
- Independent enable/disable toggle

### 10. In-App Notification Center

Notification bell with dropdown in the top bar.

- Badge shows unread count
- Dismiss individual or clear all notifications
- Deep linking to specific service details

## Analytics

### 11. Cost Analytics

Full cost analysis dashboard with interactive charts.

- **Stat Cards**: Monthly cost, yearly cost, total managed, upcoming 30 days
- **Doughnut Chart**: Cost distribution by service type
- **Bar Chart**: Renewal cost by year (from history)
- **Line Chart**: 12-month cost trend
- **Tables**: Cost by customer, by provider (with drilldown)
- **YoY Comparison**: Year-over-year quarterly comparison
- **Time Filter**: Filter stats by date range

## Authentication & Security

### 12. User Authentication (2FA)

Two-step login: email/password + OTP verification.

- Step 1: Enter credentials → verify password
- Step 2: 8-digit OTP sent to email → verify OTP
- JWT-based API authentication
- Route protection (auth guard)

### 13. Account Management

Dedicated account page (separate from Settings):

- Change password (2-step: verify current → enter new)
- Change email (verification link sent)
- Login history timeline
- Sign out

### 14. Login Audit & Email Alert

- Log all login attempts (success/failure)
- Detect new devices (IP + User Agent comparison)
- Send Gmail SMTP alert on new device login
- Login history in Account page (20 recent entries)

### 15. Security Settings

- 2FA toggle (OTP via email) — default OFF
- SMTP toggle (new device email alerts) — default OFF
- SMTP credentials configurable via Settings UI (fallback to env vars)

## PWA & Settings

### 16. PWA Install

Custom install prompt for Android/PC.

- Capture `beforeinstallprompt` event
- Custom banner with Install/Dismiss options
- Badge API: app icon shows count of services needing attention

### 17. Settings

- **Theme**: Dark / Light mode toggle
- **Web Push**: Enable/disable, re-subscribe
- **Telegram**: Bot token, Chat ID, enable/disable, test send
- **Categories**: Add/edit/delete service types
- **Data**: Export JSON backup, Import JSON restore (merge or replace)

### 18. Audit Log

Track all changes on services.

| Action | Description |
|--------|-------------|
| `create` | New service added |
| `renew` | Renewal performed |
| `update` | Fields modified (with diff) |
| `delete` | Moved to trash |
| `restore` | Restored from trash |
| `archive` | Archived |
| `unarchive` | Unarchived |

- Timeline view in service detail page
- JSONB diff storage for field changes
