/**
 * App Shell — Central app orchestrator
 * Creates app layout (nav + topbar + main content), initializes router
 */
import { addRoute, initRouter, navigate, getCurrentRoute, setBeforeResolve } from './lib/router.js';
import { createNavView } from './views/navView.js';
import { createTopbarView } from './views/topbarView.js';
import { createDashboardPage } from './pages/dashboardPage.js';
import { createRenewalFormPage } from './pages/renewalFormPage.js';
import { createRenewalDetailPage } from './pages/renewalDetailPage.js';
import { createAnalyticsPage } from './pages/analyticsPage.js';
import { createAnalyticsDetailPage } from './pages/analyticsDetailPage.js';
import { createSettingsPage } from './pages/settingsPage.js';
import { createTrashPage } from './pages/trashPage.js';
import { createAccountPage } from './pages/accountPage.js';
import { createLoginPage } from './pages/loginPage.js';
import { toggleTheme } from './lib/theme.js';
import { checkAuth, consumePendingRedirect } from './lib/authGuard.js';
import { onAuthChange, isAuthenticated, getUser, signOut as authSignOut } from './lib/authState.js';
import { initInstallPrompt } from './lib/installPrompt.js';
import { supabase } from './api.js';
import { fetchUnreadCount } from './fetchers/notificationFetcher.js';
import { checkIsEmptyDatabase, runSeedData } from './fetchers/seedFetcher.js';
import { createOnboardingView } from './views/onboardingView.js';

/**
 * Initialize the app shell and routing
 * @param {HTMLElement} appEl - The #app container
 */
export function createApp(appEl) {
    // Create app shell structure
    appEl.innerHTML = '';
    appEl.classList.add('app-shell');

    // Main content area
    const main = document.createElement('main');
    main.className = 'app-main';
    main.id = 'main-content';

    // Bottom / sidebar navigation
    const nav = createNavView({
        onNavigate: (path) => navigate(path),
        onLogout: async () => {
            await authSignOut();
            navigate('/login');
        },
    });

    // Top bar (global: theme toggle + user menu + add button)
    const topbar = createTopbarView({
        onThemeToggle: () => {
            toggleTheme();
        },
        onAddClick: () => {
            navigate('/renewal/new');
        },
        onLogout: async () => {
            await authSignOut();
            navigate('/login');
        },
        onNavigate: (path) => navigate(path),
    });

    // Content wrapper (topbar + main)
    const contentArea = document.createElement('div');
    contentArea.className = 'app-content';
    contentArea.appendChild(topbar.root);
    contentArea.appendChild(main);

    appEl.appendChild(nav.root);
    appEl.appendChild(contentArea);

    // Floating Help Button (bottom-right corner)
    // Use button + window.open() to force opening in system browser (bypass PWA scope)
    const helpFab = document.createElement('button');
    helpFab.type = 'button';
    helpFab.className = 'help-fab';
    helpFab.title = 'Hướng dẫn sử dụng';
    helpFab.setAttribute('aria-label', 'Mở hướng dẫn sử dụng');
    helpFab.innerHTML = `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
    `;
    helpFab.addEventListener('click', () => {
        window.open(`${window.location.origin}/docs/USER_GUIDE.html`, '_blank', 'noopener,noreferrer');
    });
    appEl.appendChild(helpFab);

    // Register routes
    addRoute('/', () => createDashboardPage());
    addRoute('/login', () => createLoginPage());
    addRoute('/renewal/new', () => createRenewalFormPage({ mode: 'create' }));
    addRoute('/renewal/:id/edit', (params) => createRenewalFormPage({ mode: 'edit', id: params.id }));
    addRoute('/renewal/:id', (params) => createRenewalDetailPage({ id: params.id }));
    addRoute('/analytics', () => createAnalyticsPage());
    addRoute('/analytics/customer/:name', (params) => createAnalyticsDetailPage({ type: 'customer', name: params.name }));
    addRoute('/analytics/provider/:name', (params) => createAnalyticsDetailPage({ type: 'provider', name: params.name }));
    addRoute('/trash', () => createTrashPage());
    addRoute('/account', () => createAccountPage());
    addRoute('/settings', () => createSettingsPage());

    // Auth guard — runs before each route resolution
    setBeforeResolve((pathname) => {
        return checkAuth(pathname);
    });

    // Show/hide nav + topbar based on auth state
    function updateShellVisibility() {
        const onLoginPage = getCurrentRoute() === '/login';
        nav.root.style.display = onLoginPage ? 'none' : '';
        topbar.root.style.display = onLoginPage ? 'none' : '';
        contentArea.style.marginLeft = onLoginPage ? '0' : '';
        helpFab.style.display = onLoginPage ? 'none' : '';
    }

    // Listen for auth state changes — always update nav user section
    onAuthChange((state) => {
        if (state.step === 'authenticated' && getCurrentRoute() === '/login') {
            // Restore deep link path if user was redirected to login
            const pendingPath = consumePendingRedirect();
            navigate(pendingPath || '/');

            // Check onboarding after a short delay (let dashboard render first)
            setTimeout(() => maybeShowOnboarding(appEl), 800);
        }
        // Always update nav with latest user info (ensures user section shows after reload)
        nav.update({
            currentRoute: getCurrentRoute(),
            user: state.user,
        });
        topbar.updateUser(state.user);
        updateShellVisibility();

        // Refresh notification badge only when authenticated
        if (state.step === 'authenticated') {
            topbar.refreshNotifications();
        }
    });

    // Initialize router
    initRouter(main);

    // Update nav active state + topbar title on route change
    const updateNav = () => {
        const route = getCurrentRoute();
        const user = getUser();
        nav.update({ currentRoute: route, user });
        topbar.updateTitle(route);
        topbar.updateUser(user);
        updateShellVisibility();
    };
    window.addEventListener('popstate', updateNav);
    updateNav();

    // Fetch alert count for nav badge
    fetchAlertCount().then(count => {
        nav.update({ currentRoute: getCurrentRoute(), alertCount: count });
    });

    // Fetch unread notification count for app icon badge
    fetchUnreadCount().then(count => updateAppBadge(count));

    // Re-fetch nav badge when renewals change (archive/unarchive/delete)
    window.addEventListener('renewals-changed', () => {
        fetchAlertCount().then(count => {
            nav.update({ currentRoute: getCurrentRoute(), alertCount: count });
        });
    });

    // Update app icon badge when notifications change (read/dismiss)
    window.addEventListener('notifications-changed', () => {
        fetchUnreadCount().then(count => updateAppBadge(count));
    });

    // Initialize PWA install prompt (Android/PC)
    initInstallPrompt();

    // Sync topbar theme icon when theme changes from Settings page
    window.addEventListener('theme-changed', () => {
        topbar.updateThemeIcon();
    });
}

/**
 * Fetch count of renewals expiring within 30 days
 * @returns {Promise<number>}
 */
async function fetchAlertCount() {
    try {
        const cutoff = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const { count, error } = await supabase
            .from('renewals')
            .select('id', { count: 'exact', head: true })
            .eq('is_active', true)
            .is('deleted_at', null)
            .is('archived_at', null)
            .lte('expiry_date', cutoff);

        if (error) throw error;
        return count || 0;
    } catch {
        return 0;
    }
}

/**
 * Update the app icon badge with unread notification count (Windows/macOS/iOS)
 * Uses the Badging API — no-op if not supported
 * @param {number} count - Unread notification count
 */
function updateAppBadge(count) {
    if ('setAppBadge' in navigator) {
        if (count > 0) {
            navigator.setAppBadge(count).catch(() => { });
        } else {
            navigator.clearAppBadge().catch(() => { });
        }
    }
}

/**
 * Show onboarding dialog if first login and database is empty
 * @param {HTMLElement} appEl - The #app container
 */
async function maybeShowOnboarding(appEl) {
    // Skip if already done
    if (localStorage.getItem('onboarding_done')) return;

    // Check if database is empty
    const isEmpty = await checkIsEmptyDatabase();
    if (!isEmpty) {
        localStorage.setItem('onboarding_done', 'true');
        return;
    }

    // Show onboarding dialog
    const view = createOnboardingView({
        onSeed: async (onProgress) => {
            const result = await runSeedData(onProgress);
            if (result.success) {
                view.setResultText(
                    `Đã tạo ${result.count} dịch vụ mẫu và ${result.historyCount} bản ghi lịch sử.`
                );
                localStorage.setItem('onboarding_done', 'true');
                // Refresh dashboard data
                window.dispatchEvent(new CustomEvent('renewals-changed'));
            } else {
                throw new Error(result.error);
            }
        },
        onSkip: () => {
            localStorage.setItem('onboarding_done', 'true');
        },
    });

    appEl.appendChild(view.root);
}
