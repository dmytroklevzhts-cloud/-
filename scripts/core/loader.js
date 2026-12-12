/**
 * Лінивий завантажувач зовнішніх скриптів із кешуванням Promise
 * Використовується для підвантаження Three.js лише при наближенні до Секції 07.
 */

const scriptPromises = new Map();

/**
 * Завантажує зовнішній класичний <script> один раз
 * @param {string} src
 * @returns {Promise<void>}
 */
export function loadScript(src) {
    if (scriptPromises.has(src)) {
        return scriptPromises.get(src);
    }

    const promise = new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            if (existing.dataset.loaded === 'true') {
                resolve();
                return;
            }
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener('error', () => reject(new Error(`Не вдалося завантажити ${src}`)), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => {
            script.dataset.loaded = 'true';
            resolve();
        };
        script.onerror = () => {
            scriptPromises.delete(src);
            reject(new Error(`Не вдалося завантажити ${src}`));
        };
        document.head.appendChild(script);
    });

    scriptPromises.set(src, promise);
    return promise;
}

/**
 * Послідовно завантажує Three.js + OrbitControls + STLLoader з єдиного CDN
 * @returns {Promise<typeof window.THREE>}
 */
export async function loadThreeBundle() {
    if (window.THREE && window.THREE.OrbitControls && window.THREE.STLLoader) {
        return window.THREE;
    }

    const CDN_BASE = 'https://cdn.jsdelivr.net/npm/three@0.128.0';
    if (!window.THREE) {
        await loadScript(`${CDN_BASE}/build/three.min.js`);
    }

    await Promise.all([
        window.THREE?.OrbitControls ? Promise.resolve() : loadScript(`${CDN_BASE}/examples/js/controls/OrbitControls.js`),
        window.THREE?.STLLoader ? Promise.resolve() : loadScript(`${CDN_BASE}/examples/js/loaders/STLLoader.js`)
    ]);

    return window.THREE;
}
