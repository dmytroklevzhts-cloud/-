/**
 * Хелпери для IntersectionObserver (лінива ініціалізація та пауза фонових анімацій)
 */

/**
 * Постійно відстежує видимість елемента у viewport
 * @param {Element|null} target
 * @param {Object} callbacks
 * @param {Function} [callbacks.onEnter]
 * @param {Function} [callbacks.onLeave]
 * @param {string} [callbacks.rootMargin='0px']
 * @param {number} [callbacks.threshold=0.01]
 * @returns {IntersectionObserver|null}
 */
export function observeVisibility(target, { onEnter, onLeave, rootMargin = '0px', threshold = 0.01 } = {}) {
    if (!target) return null;

    if (!('IntersectionObserver' in window)) {
        if (typeof onEnter === 'function') onEnter();
        return null;
    }

    let isVisible = false;
    const observer = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;

        if (entry.isIntersecting && !isVisible) {
            isVisible = true;
            if (typeof onEnter === 'function') onEnter(entry);
        } else if (!entry.isIntersecting && isVisible) {
            isVisible = false;
            if (typeof onLeave === 'function') onLeave(entry);
        }
    }, { rootMargin, threshold });

    observer.observe(target);
    return observer;
}

/**
 * Одноразово викликає callback, коли елемент вперше наближається до viewport
 * @param {Element|null} target
 * @param {Function} callback
 * @param {Object} [options]
 * @returns {IntersectionObserver|null}
 */
export function onFirstVisible(target, callback, { rootMargin = '300px 0px', threshold = 0.01 } = {}) {
    if (!target || typeof callback !== 'function') return null;

    if (!('IntersectionObserver' in window)) {
        callback();
        return null;
    }

    let triggered = false;
    const observer = new IntersectionObserver((entries) => {
        if (triggered) return;
        if (entries.some((entry) => entry.isIntersecting)) {
            triggered = true;
            observer.disconnect();
            callback();
        }
    }, { rootMargin, threshold });

    observer.observe(target);
    return observer;
}
