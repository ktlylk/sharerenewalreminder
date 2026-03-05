/**
 * History API SPA Router
 * Routes: / → dashboard, /renewal/new → form, /renewal/:id → detail, etc.
 */

const routes = [];
let currentCleanup = null;
let beforeResolveHook = null;

/**
 * Set a hook that runs before each route resolution
 * @param {Function} hook - Function(pathname) => boolean (false = prevent render)
 */
export function setBeforeResolve(hook) {
    beforeResolveHook = hook;
}

/**
 * Register a route
 * @param {string} pattern - Route pattern (e.g. '/', '/renewal/:id')
 * @param {Function} handler - Function(params) → { root, cleanup? }
 */
export function addRoute(pattern, handler) {
    routes.push({ pattern, handler });
}

/**
 * Match pathname against a route pattern and extract params
 * @param {string} pathname
 * @param {string} pattern
 * @returns {Object|null} params or null if no match
 */
function matchRoute(pathname, pattern) {
    const pathParts = pathname.split('/').filter(Boolean);
    const patternParts = pattern.split('/').filter(Boolean);

    // Special case: both are root
    if (pathParts.length === 0 && patternParts.length === 0) {
        return {};
    }

    if (pathParts.length !== patternParts.length) return null;

    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
        if (patternParts[i].startsWith(':')) {
            params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
        } else if (patternParts[i] !== pathParts[i]) {
            return null;
        }
    }
    return params;
}

/**
 * Resolve current pathname to a route and mount the page
 * @param {HTMLElement} container - The main content container
 */
function resolveRoute(container) {
    // Strip query string / hash — deep links from Telegram may have trailing ?
    const rawPath = location.pathname || '/';
    const pathname = rawPath.replace(/[?#].*$/, '');

    // Auth guard hook — can prevent route resolution
    if (beforeResolveHook && !beforeResolveHook(pathname)) {
        return;
    }

    for (const route of routes) {
        const params = matchRoute(pathname, route.pattern);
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
    navigate('/');
}

/**
 * Initialize router — listen to popstate events
 * @param {HTMLElement} container - The main content container
 */
export function initRouter(container) {
    window.addEventListener('popstate', () => resolveRoute(container));
    // Initial resolve
    resolveRoute(container);
}

/**
 * Navigate to a path route
 * @param {string} path - e.g. '/', '/renewal/new'
 */
export function navigate(path) {
    history.pushState(null, '', path);
    // Manually dispatch popstate so router picks up the change
    window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Get current route path
 * @returns {string}
 */
export function getCurrentRoute() {
    return location.pathname || '/';
}
