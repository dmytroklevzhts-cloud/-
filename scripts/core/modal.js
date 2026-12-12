/**
 * Єдиний контролер модальних вікон (Modal Controller)
 * Централізує відкриття/закриття, Escape, клік по бекдропу та блокування скролу body.
 */

let openModalsCount = 0;

function lockBodyScroll() {
    openModalsCount += 1;
    if (openModalsCount === 1) {
        document.body.style.overflow = 'hidden';
    }
}

function unlockBodyScroll() {
    openModalsCount = Math.max(0, openModalsCount - 1);
    if (openModalsCount === 0) {
        document.body.style.overflow = '';
    }
}

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
].join(', ');

function getFocusableElements(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden'
    );
}

/**
 * Створює керований екземпляр модального вікна
 * @param {HTMLElement|null} modalEl
 * @param {Object} [options]
 * @param {string} [options.backdropSelector]
 * @param {string} [options.closeSelector]
 * @param {Function} [options.onClose]
 * @param {Function} [options.onKeyDown]
 */
export function createModalController(modalEl, options = {}) {
    if (!modalEl) {
        return { open() {}, close() {}, isOpen: () => false };
    }

    const {
        backdropSelector = '',
        closeSelector = '',
        onClose = null,
        onKeyDown = null
    } = options;

    let previouslyFocused = null;
    const isOpen = () => modalEl.classList.contains('is-open');

    function open() {
        if (!isOpen()) {
            previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            modalEl.classList.add('is-open');
            modalEl.setAttribute('aria-hidden', 'false');
            lockBodyScroll();

            requestAnimationFrame(() => {
                if (!isOpen()) return;
                const focusables = getFocusableElements(modalEl);
                const preferred = (closeSelector && modalEl.querySelector(closeSelector)) || focusables[0];
                if (preferred && typeof preferred.focus === 'function') {
                    preferred.focus({ preventScroll: true });
                } else {
                    if (!modalEl.hasAttribute('tabindex')) modalEl.setAttribute('tabindex', '-1');
                    modalEl.focus({ preventScroll: true });
                }
            });
        }
    }

    function close() {
        if (!isOpen()) return;
        modalEl.classList.remove('is-open');
        modalEl.setAttribute('aria-hidden', 'true');
        unlockBodyScroll();
        if (previouslyFocused && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
            previouslyFocused.focus({ preventScroll: true });
        }
        previouslyFocused = null;
        if (typeof onClose === 'function') onClose();
    }

    modalEl.addEventListener('click', (e) => {
        const hitBackdrop = backdropSelector && e.target.matches(backdropSelector);
        const hitClose = closeSelector && Boolean(e.target.closest(closeSelector));
        if (hitBackdrop || hitClose) {
            e.stopPropagation();
            close();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (!isOpen()) return;
        if (e.key === 'Escape') {
            close();
            return;
        }
        if (e.key === 'Tab') {
            const focusables = getFocusableElements(modalEl);
            if (focusables.length === 0) {
                e.preventDefault();
                return;
            }
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            const active = document.activeElement;
            if (e.shiftKey) {
                if (active === first || !modalEl.contains(active)) {
                    e.preventDefault();
                    last.focus();
                }
            } else if (active === last || !modalEl.contains(active)) {
                e.preventDefault();
                first.focus();
            }
            return;
        }
        if (typeof onKeyDown === 'function') {
            onKeyDown(e);
        }
    });

    return { open, close, isOpen };
}
