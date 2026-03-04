/**
 * PWA Install Prompt — Custom install banner for Android/PC
 * Captures the beforeinstallprompt event and shows a custom UI banner
 * Auto-hides if already installed or user dismissed
 */
import { icon, icons } from '../icons.js';

const DISMISS_KEY = 'pwa-install-dismissed';

let deferredPrompt = null;
let bannerEl = null;

/**
 * Initialize install prompt handler
 * Call this in app.js after shell is ready
 */
export function initInstallPrompt() {
    // Skip if already dismissed or already installed (standalone mode)
    if (isStandalone() || localStorage.getItem(DISMISS_KEY)) return;

    // Capture the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallBanner();
    });

    // Auto-hide banner when app is installed
    window.addEventListener('appinstalled', () => {
        hideInstallBanner();
        deferredPrompt = null;
        console.log('[PWA] App installed successfully');
    });
}

/**
 * Check if running as installed PWA
 */
function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches
        || window.navigator.standalone === true;
}

/**
 * Show the custom install banner at the bottom of the screen
 */
function showInstallBanner() {
    if (bannerEl) return;

    bannerEl = document.createElement('div');
    bannerEl.className = 'pwa-install-banner';
    bannerEl.setAttribute('role', 'alert');

    // Icon
    const iconEl = document.createElement('div');
    iconEl.className = 'pwa-install-icon';
    iconEl.appendChild(icon(icons.download, 22));

    // Text
    const textEl = document.createElement('div');
    textEl.className = 'pwa-install-text';
    textEl.innerHTML = `
        <strong>Cài đặt ứng dụng</strong>
        <span>Thêm Renewal Reminder vào màn hình chính để truy cập nhanh hơn</span>
    `;

    // Install button
    const installBtn = document.createElement('button');
    installBtn.className = 'pwa-install-btn';
    installBtn.textContent = 'Cài đặt';
    installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            console.log('[PWA] User accepted install prompt');
        }
        deferredPrompt = null;
        hideInstallBanner();
    });

    // Dismiss button
    const dismissBtn = document.createElement('button');
    dismissBtn.className = 'pwa-install-dismiss';
    dismissBtn.setAttribute('aria-label', 'Đóng');
    dismissBtn.appendChild(icon(icons.x, 18));
    dismissBtn.addEventListener('click', () => {
        localStorage.setItem(DISMISS_KEY, 'true');
        hideInstallBanner();
    });

    bannerEl.appendChild(iconEl);
    bannerEl.appendChild(textEl);
    bannerEl.appendChild(installBtn);
    bannerEl.appendChild(dismissBtn);

    document.body.appendChild(bannerEl);

    // Animate in
    requestAnimationFrame(() => {
        bannerEl.classList.add('show');
    });
}

/**
 * Hide and remove the install banner
 */
function hideInstallBanner() {
    if (!bannerEl) return;
    bannerEl.classList.remove('show');
    bannerEl.addEventListener('transitionend', () => {
        bannerEl.remove();
        bannerEl = null;
    }, { once: true });
    // Fallback remove if transition doesn't fire
    setTimeout(() => {
        if (bannerEl) {
            bannerEl.remove();
            bannerEl = null;
        }
    }, 500);
}
