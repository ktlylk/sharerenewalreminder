/**
 * Auth Guard — Route protection
 * Blocks access to protected routes when not authenticated
 * Redirects authenticated users away from public routes
 */
import { isAuthenticated } from './authState.js';
import { navigate } from './router.js';

const PUBLIC_ROUTES = ['/login'];

/**
 * Check auth before rendering a page
 * @param {string} currentRoute - Current route path
 * @returns {boolean} true if page should render, false if redirected
 */
export function checkAuth(currentRoute) {
    const isPublic = PUBLIC_ROUTES.some(r => currentRoute === r || currentRoute.startsWith(r + '/'));

    // Not authenticated + trying to access protected route → redirect to login
    if (!isAuthenticated() && !isPublic) {
        navigate('/login');
        return false;
    }

    // Authenticated + trying to access public route → redirect to dashboard
    if (isAuthenticated() && isPublic) {
        navigate('/');
        return false;
    }

    return true;
}
