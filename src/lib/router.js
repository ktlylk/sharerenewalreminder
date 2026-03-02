/**
 * Hash-based SPA Router
 * Routes: #/ → dashboard, #/renewal/new → form, #/renewal/:id → detail, etc.
 */

const routes = [];
let currentCleanup = null;

/**
 * Register a route
 * @param {string} pattern - Route pattern (e.g. '#/', '#/renewal/:id')
 * @param {Function} handler - Function(params) → { root, cleanup? }
 */
export function addRoute(pattern, handler) {
    routes.push({ pattern, handler });
}

/**
 * Parse hash into path and extract params
 * @param {string} hash
 * @param {string} pattern
 * @returns {Object|null} params or null if no match
 */
function matchRoute(hash, pattern) {
    const hashParts = hash.replace('#', '').split('/').filter(Boolean);
    const patternParts = pattern.replace('#', '').split('/').filter(Boolean);

    // Special case: both are root
    if (hashParts.length === 0 && patternParts.length === 0) {
        return {};
    }

    if (hashParts.length !== patternParts.length) return null;

    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
            params[patternParts[i].slice(1)] = hashParts[i];
        } else if (patternParts[i] !== hashParts[i]) {
            return null;
        }
    }
    return params;
}

/**
 * Resolve current hash to a route and mount the page
 * @param {HTMLElement} container - The main content container
 */
function resolveRoute(container) {
    const hash = location.hash || '#/';

    for (const route of routes) {
        const params = matchRoute(hash, route.pattern);
        if (params !== null) {
            // Cleanup previous page
            if (currentCleanup) {
                currentCleanup();
                currentCleanup = null;
            }

            // Clear container
            container.innerHTML = '';

            // Create new page
            const page = route.handler(params);
            if (page && page.root) {
                container.appendChild(page.root);
            }
            if (page && page.cleanup) {
                currentCleanup = page.cleanup;
            }
            return;
        }
    }

    // 404 fallback → redirect to dashboard
    navigate('#/');
}

/**
 * Initialize router — listen to hashchange events
 * @param {HTMLElement} container - The main content container
 */
export function initRouter(container) {
    window.addEventListener('hashchange', () => resolveRoute(container));
    // Initial resolve
    resolveRoute(container);
}

/**
 * Navigate to a hash route
 * @param {string} hash - e.g. '#/', '#/renewal/new'
 */
export function navigate(hash) {
    location.hash = hash;
}

/**
 * Get current route hash
 * @returns {string}
 */
export function getCurrentRoute() {
    return location.hash || '#/';
}
