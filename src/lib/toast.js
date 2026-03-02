/**
 * Toast notification — shared Shoelace toast utility
 * Usage: showToast('Message', 'success')
 * Variants: primary, success, danger, warning, neutral
 */
export function showToast(message, variant = 'primary') {
    const alert = Object.assign(document.createElement('sl-alert'), {
        variant,
        closable: true,
        duration: 3000,
    });
    alert.innerHTML = `<span>${message}</span>`;

    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    container.appendChild(alert);
    // Wait for Shoelace to define the element
    requestAnimationFrame(() => alert.toast?.());
}
