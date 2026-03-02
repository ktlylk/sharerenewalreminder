/**
 * Topbar View — Global top navigation bar
 * Contains breadcrumb navigation, dark mode toggle, and "Thêm mới" button
 * Props: { onThemeToggle, onAddClick }
 */
import { icon, icons } from '../icons.js';
import { getTheme } from '../lib/theme.js';
import { createBreadcrumbView } from './breadcrumbView.js';

export function createTopbarView(props) {
    const root = document.createElement('header');
    root.className = 'app-topbar';

    // Left: Breadcrumb
    const titleArea = document.createElement('div');
    titleArea.className = 'topbar-title-area';

    const breadcrumb = createBreadcrumbView();
    titleArea.appendChild(breadcrumb.root);
    root.appendChild(titleArea);

    // Right: Actions
    const actions = document.createElement('div');
    actions.className = 'topbar-actions';

    // Theme toggle button
    const themeBtn = document.createElement('button');
    themeBtn.className = 'topbar-btn topbar-btn-icon';
    themeBtn.setAttribute('aria-label', 'Toggle theme');
    themeBtn.setAttribute('title', 'Chuyển giao diện');
    themeBtn.addEventListener('click', () => {
        props.onThemeToggle();
        updateThemeIcon();
    });
    actions.appendChild(themeBtn);

    // Add new button
    const addBtn = document.createElement('button');
    addBtn.className = 'topbar-btn topbar-btn-primary';
    addBtn.setAttribute('aria-label', 'Thêm mới dịch vụ');
    addBtn.innerHTML = `<span class="topbar-btn-text">Thêm mới</span>`;
    addBtn.addEventListener('click', () => props.onAddClick());
    actions.appendChild(addBtn);

    root.appendChild(actions);

    // Inject icons after DOM ready
    requestAnimationFrame(() => {
        updateThemeIcon();
        const addIconEl = icon(icons.plus, 18);
        addBtn.insertBefore(addIconEl, addBtn.firstChild);
    });

    function updateThemeIcon() {
        const isDark = getTheme() === 'dark';
        themeBtn.replaceChildren(icon(isDark ? icons.sun : icons.moon, 20));
    }

    function updateTitle(path) {
        breadcrumb.update(path);
    }

    return { root, updateTitle, updateThemeIcon };
}
