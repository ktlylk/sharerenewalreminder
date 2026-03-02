/**
 * Nav View — Bottom navigation bar (mobile) / Sidebar (desktop)
 * Props: { onNavigate(hash) }
 */
import { icon, icons } from '../icons.js';

const NAV_ITEMS = [
    { hash: '#/', label: 'Dashboard', iconDef: icons.home },
    { hash: '#/analytics', label: 'Analytics', iconDef: icons.chart },
    { hash: '#/settings', label: 'Cài đặt', iconDef: icons.settings },
];

export function createNavView(props) {
    const root = document.createElement('nav');
    root.className = 'bottom-nav';
    root.setAttribute('aria-label', 'Main navigation');

    // Logo for desktop sidebar
    const logo = document.createElement('div');
    logo.className = 'hidden lg:flex items-center gap-3 px-2 mb-6';
    logo.innerHTML = `
        <div class="w-9 h-9 rounded-xl flex items-center justify-center" style="background: var(--color-primary)">
            <span class="text-white font-bold text-sm">RR</span>
        </div>
        <span class="font-bold text-base" style="color: var(--color-text)">Renewal Reminder</span>
    `;
    root.appendChild(logo);

    // Nav items
    NAV_ITEMS.forEach(item => {
        const btn = document.createElement('a');
        btn.className = 'nav-item';
        btn.href = item.hash;
        btn.setAttribute('data-route', item.hash);
        btn.setAttribute('aria-label', item.label);

        const iconEl = icon(item.iconDef, 22);
        const label = document.createElement('span');
        label.textContent = item.label;

        btn.appendChild(iconEl);
        btn.appendChild(label);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            props.onNavigate(item.hash);
        });

        root.appendChild(btn);
    });

    const update = (state) => {
        const currentRoute = state?.currentRoute || '#/';
        root.querySelectorAll('.nav-item').forEach(el => {
            const route = el.getAttribute('data-route');
            // Match exact or prefix for sub-routes
            const isActive = currentRoute === route ||
                (route === '#/' && (currentRoute === '#/' || currentRoute === ''));
            el.classList.toggle('active', isActive);
        });
    };

    return { root, update };
}
