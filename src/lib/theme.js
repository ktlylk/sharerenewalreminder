/**
 * Theme manager — handles light/dark mode toggle with localStorage persistence
 * Syncs both Tailwind (class strategy) and Shoelace (sl-theme-*) themes
 */

const STORAGE_KEY = 'theme';
const DARK = 'dark';
const LIGHT = 'light';

/**
 * Get the current theme from localStorage or default to light
 * @returns {'dark'|'light'}
 */
export function getTheme() {
    return localStorage.getItem(STORAGE_KEY) || LIGHT;
}

/**
 * Apply theme classes to <html> element and sync Shoelace theme
 * @param {'dark'|'light'} theme
 */
function applyTheme(theme) {
    const html = document.documentElement;

    if (theme === DARK) {
        html.classList.add('dark');
        html.classList.remove('light');
        html.classList.add('sl-theme-dark');
        html.classList.remove('sl-theme-light');
    } else {
        html.classList.add('light');
        html.classList.remove('dark');
        html.classList.add('sl-theme-light');
        html.classList.remove('sl-theme-dark');
    }

    // Update meta theme-color for mobile browser chrome
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', theme === DARK ? '#0F172A' : '#F8FAFC');
    }
}

/**
 * Initialize theme on app load — reads localStorage, applies classes
 */
export function initTheme() {
    const theme = getTheme();
    applyTheme(theme);
}

/**
 * Toggle between dark and light themes
 * @returns {'dark'|'light'} The new active theme
 */
export function toggleTheme() {
    const current = getTheme();
    const next = current === DARK ? LIGHT : DARK;
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    return next;
}

/**
 * Set a specific theme (used by Settings page)
 * @param {'dark'|'light'} theme
 */
export function setTheme(theme) {
    const valid = theme === LIGHT ? LIGHT : DARK;
    localStorage.setItem(STORAGE_KEY, valid);
    applyTheme(valid);
}
