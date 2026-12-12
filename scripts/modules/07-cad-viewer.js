/**
 * Секція 07: Інтерактивний 3D CAD Showroom (Three.js)
 * Особливості:
 * - Ліниве завантаження Three.js + OrbitControls + STLLoader при наближенні до секції
 * - Автопауза WebGL-рендерингу поза viewport і при прихованій вкладці
 * - Кешування геометрії та EdgesGeometry без витоків GPU-пам'яті
 * - Локальна обробка клавіатури (тільки коли Секція 07 у полі зору)
 */

import { CAD_MODELS } from '../data/cad-models.js';
import { onFirstVisible, observeVisibility } from '../core/viewport.js';
import { loadThreeBundle } from '../core/loader.js';

export function initCadViewer() {
    const section7 = document.getElementById('section-7');
    if (!section7) return;

    let started = false;

    async function startViewer() {
        if (started) return;
        started = true;

        const loadingOverlay = document.getElementById('cad-loading');
        const loadingText = document.getElementById('cad-loading-text');
        if (loadingOverlay) loadingOverlay.style.display = 'flex';
        if (loadingText) loadingText.textContent = 'Підключення 3D-рушія...';

        try {
            const THREE = await loadThreeBundle();
            if (!THREE) throw new Error('Three.js недоступний');
            initCadViewerInternal(section7, THREE);
        } catch (err) {
            console.error('[CadViewer] Помилка ініціалізації 3D:', err);
            if (loadingText) loadingText.textContent = 'Не вдалося завантажити 3D-переглядач.';
            started = false;
        }
    }

    onFirstVisible(section7, startViewer, { rootMargin: '450px 0px', threshold: 0.01 });

    if (window.location.hash === '#section-7') {
        startViewer();
    }

    const pill7 = document.querySelector(".site-header__pill[data-section='section-7']");
    if (pill7) {
        pill7.addEventListener('click', startViewer, { once: true });
    }
}

function initCadViewerInternal(section7, THREE) {
    const container = document.getElementById('cad-canvas-wrap');
    const canvas = document.getElementById('cad-canvas');
    if (!container || !canvas) return;

    const scene = new THREE.Scene();

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    function getContainerSize() {
        return {
            w: container.clientWidth || 1060,
            h: container.clientHeight || 590
        };
    }

    const initialSize = getContainerSize();
    renderer.setSize(initialSize.w, initialSize.h);

    const getAdaptiveFov = (w) => (w < 480 ? 50 : w < 768 ? 44 : 40);
    const camera = new THREE.PerspectiveCamera(getAdaptiveFov(initialSize.w), initialSize.w / initialSize.h, 0.1, 100);
    const DEFAULT_CAMERA_POS = new THREE.Vector3(3.6, 2.6, 4.2);
    camera.position.copy(DEFAULT_CAMERA_POS);

    const prefersReducedMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    let controls = null;
    if (typeof THREE.OrbitControls !== 'undefined') {
        controls = new THREE.OrbitControls(camera, canvas);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = !prefersReducedMotion;
        controls.autoRotateSpeed = 1.0;
        controls.enableZoom = true;
        controls.minDistance = 1.8;
        controls.maxDistance = 9.0;
        controls.enablePan = false;
        controls.target.set(0, 0, 0);
    }

    // Студійне освітлення
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(6, 9, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdcd6f0, 0.6);
    fillLight.position.set(-6, -2, -4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x6453A3, 1.4, 15);
    rimLight.position.set(2, 4, -4);
    scene.add(rimLight);

    let gridHelper = null;
    let currentGridY = -1.45;

    function buildGrid(isDark) {
        if (gridHelper) {
            scene.remove(gridHelper);
            gridHelper.geometry.dispose();
            if (Array.isArray(gridHelper.material)) {
                gridHelper.material.forEach((m) => m.dispose());
            } else {
                gridHelper.material.dispose();
            }
        }
        const centerColor = isDark ? 0x8b5cf6 : 0x6453a3;
        const lineColor = isDark ? 0x322d4a : 0xd0cce0;
        gridHelper = new THREE.GridHelper(6, 24, centerColor, lineColor);
        gridHelper.position.y = currentGridY;
        gridHelper.material.opacity = isDark ? 0.42 : 0.35;
        gridHelper.material.transparent = true;
        scene.add(gridHelper);
    }

    let currentIndex = 0;
    let loadRequestToken = 0;
    const modelCache = new Map(); // file -> { geometry, edgesGeom, size, scale, gridY }
    let activeModelGroup = null;
    let activeSlide = null;
    let isWireframeMode = false;

    // Управління життєвим циклом WebGL rAF (пауза поза viewport та при згорнутій вкладці)
    let isSectionVisible = true;
    let rafId = null;

    const cadMaterial = new THREE.MeshStandardMaterial({
        color: 0xded8f6,
        metalness: 0.84,
        roughness: 0.28
    });

    const edgesMaterial = new THREE.LineBasicMaterial({
        color: 0x483a80,
        transparent: true,
        opacity: 0.45
    });

    function syncThemeToScene() {
        const isDark = document.documentElement.classList.contains('dark');
        cadMaterial.color.setHex(isDark ? 0xcfc7f5 : 0xded8f6);
        cadMaterial.roughness = isDark ? 0.24 : 0.28;
        edgesMaterial.color.setHex(isDark ? 0xa78bfa : 0x483a80);
        edgesMaterial.opacity = isWireframeMode ? 0.85 : (isDark ? 0.5 : 0.45);
        rimLight.color.setHex(isDark ? 0xa78bfa : 0x6453a3);
        rimLight.intensity = isDark ? 2.0 : 1.4;
        ambientLight.intensity = isDark ? 0.85 : 0.75;
        buildGrid(isDark);
    }

    syncThemeToScene();

    if ('MutationObserver' in window) {
        const themeObserver = new MutationObserver(() => syncThemeToScene());
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }

    // Кеш DOM-елементів сайдбару
    const detailsContainer = document.getElementById('cad-active-details');
    const titleEl = document.getElementById('cad-active-title');
    const catEl = document.getElementById('cad-active-category');
    const descEl = document.getElementById('cad-active-desc');
    const headerNameEl = document.getElementById('cad-active-header-name');
    const counterEl = document.getElementById('cad-model-counter');
    const loadingOverlay = document.getElementById('cad-loading');
    const loadingText = document.getElementById('cad-loading-text');
    let modelButtons = [];

    function updateSidebarInfo(model, direction) {
        modelButtons.forEach((btn, idx) => {
            btn.classList.toggle('cad-model-btn--active', idx === model.id - 1);
        });

        if (counterEl) counterEl.textContent = `0${model.id} / 0${CAD_MODELS.length}`;

        const applyText = () => {
            if (titleEl) titleEl.textContent = model.name;
            if (catEl) catEl.textContent = model.category;
            if (descEl) descEl.textContent = model.desc;
            if (headerNameEl) {
                headerNameEl.textContent = `3D МОДЕЛЬ 0${model.id} • ${model.category.toUpperCase()}`;
            }
        };

        if (detailsContainer) {
            const slideClass = direction >= 0 ? 'cad-details--slide-left' : 'cad-details--slide-right';
            detailsContainer.classList.add(slideClass);
            setTimeout(() => {
                applyText();
                detailsContainer.classList.remove(slideClass);
            }, 120);
        } else {
            applyText();
        }
    }

    function prepareCachedAsset(geometry) {
        geometry.rotateX(-Math.PI / 2);
        geometry.computeVertexNormals();
        geometry.center();
        geometry.computeBoundingBox();

        const size = new THREE.Vector3();
        geometry.boundingBox.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.6 / maxDim;
        const gridY = -(size.y * scale) / 2 - 0.02;

        // EdgesGeometry будується ОДИН раз і перевикористовується (0 витоків пам'яті GPU)
        const edgesGeom = new THREE.EdgesGeometry(geometry, 26);

        return { geometry, edgesGeom, size, scale, gridY };
    }

    function createModelGroup(asset) {
        const group = new THREE.Group();
        const mesh = new THREE.Mesh(asset.geometry, cadMaterial);
        mesh.scale.set(asset.scale, asset.scale, asset.scale);

        const edges = new THREE.LineSegments(asset.edgesGeom, edgesMaterial);
        mesh.add(edges);

        group.add(mesh);
        group.userData = { gridY: asset.gridY };
        return group;
    }

    function displayAsset(asset, model, direction = 1) {
        const newGroup = createModelGroup(asset);

        if (!activeModelGroup || direction === 0) {
            if (activeModelGroup) scene.remove(activeModelGroup);
            newGroup.position.set(0, 0, 0);
            scene.add(newGroup);
            activeModelGroup = newGroup;
            currentGridY = asset.gridY;
            if (gridHelper) gridHelper.position.y = currentGridY;
            updateSidebarInfo(model, 0);
            if (loadingOverlay) loadingOverlay.style.display = 'none';
            return;
        }

        if (activeSlide) {
            if (activeSlide.outgoingGroup) scene.remove(activeSlide.outgoingGroup);
            activeSlide.incomingGroup.position.set(0, 0, 0);
            activeSlide = null;
        }

        const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        camRight.y = 0;
        camRight.normalize();

        const offsetVec = camRight.clone().multiplyScalar(5.2 * direction);
        newGroup.position.copy(offsetVec);
        scene.add(newGroup);

        const outgoing = activeModelGroup;
        activeModelGroup = newGroup;

        activeSlide = {
            startTime: performance.now(),
            duration: 440,
            outgoingGroup: outgoing,
            outgoingStart: outgoing.position.clone(),
            outgoingEnd: offsetVec.clone().negate(),
            incomingGroup: newGroup,
            incomingStart: newGroup.position.clone(),
            incomingEnd: new THREE.Vector3(0, 0, 0),
            startGridY: gridHelper.position.y,
            endGridY: asset.gridY
        };

        updateSidebarInfo(model, direction);
        if (loadingOverlay) loadingOverlay.style.display = 'none';
    }

    const stlLoader = typeof THREE.STLLoader !== 'undefined' ? new THREE.STLLoader() : null;

    function loadModelByIndex(index, forceDirection) {
        const wrapped = ((index % CAD_MODELS.length) + CAD_MODELS.length) % CAD_MODELS.length;
        if (wrapped === currentIndex && activeModelGroup) return;

        let direction = 1;
        if (forceDirection !== undefined) {
            direction = forceDirection;
        } else if (currentIndex === CAD_MODELS.length - 1 && wrapped === 0) {
            direction = 1;
        } else if (currentIndex === 0 && wrapped === CAD_MODELS.length - 1) {
            direction = -1;
        } else {
            direction = wrapped >= currentIndex ? 1 : -1;
        }

        currentIndex = wrapped;
        const model = CAD_MODELS[currentIndex];
        const reqToken = ++loadRequestToken;

        const cached = modelCache.get(model.file);
        if (cached) {
            displayAsset(cached, model, direction);
            return;
        }

        if (loadingOverlay) {
            loadingOverlay.style.display = 'flex';
            if (loadingText) loadingText.textContent = `Завантаження: ${model.shortName}...`;
        }

        if (!stlLoader) {
            console.error('[CadViewer] STLLoader недоступний.');
            if (loadingOverlay) loadingOverlay.style.display = 'none';
            return;
        }

        stlLoader.load(
            model.file,
            (geometry) => {
                const asset = prepareCachedAsset(geometry);
                modelCache.set(model.file, asset);
                // Якщо юзер вже встиг перемкнути на іншу модель — не перетираємо поточну
                if (reqToken === loadRequestToken) {
                    displayAsset(asset, model, direction);
                }
            },
            (xhr) => {
                if (reqToken === loadRequestToken && xhr.lengthComputable && loadingText) {
                    const percent = Math.round((xhr.loaded / xhr.total) * 100);
                    loadingText.textContent = `Завантаження: ${model.shortName} (${percent}%)...`;
                }
            },
            (err) => {
                console.error(`[CadViewer] Помилка завантаження ${model.file}:`, err);
                if (reqToken === loadRequestToken && loadingOverlay) {
                    loadingOverlay.style.display = 'none';
                }
            }
        );
    }

    function renderModelButtons() {
        const grid = document.getElementById('cad-models-grid');
        if (!grid) return;

        grid.textContent = '';
        modelButtons = CAD_MODELS.map((m, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cad-model-btn' + (idx === 0 ? ' cad-model-btn--active' : '');
            btn.dataset.index = idx;
            btn.innerHTML = `
                <span class="cad-model-btn__num">0${m.id}</span>
                <span class="cad-model-btn__name">${m.shortName}</span>
            `;
            btn.addEventListener('click', () => loadModelByIndex(idx));
            grid.appendChild(btn);
            return btn;
        });
    }

    renderModelButtons();

    const prevBtn = document.getElementById('cad-prev-btn');
    const nextBtn = document.getElementById('cad-next-btn');
    const rotateBtn = document.getElementById('cad-btn-rotate');
    const wireframeBtn = document.getElementById('cad-btn-wireframe');
    const resetBtn = document.getElementById('cad-btn-reset');

    if (prevBtn) prevBtn.addEventListener('click', () => loadModelByIndex(currentIndex - 1, -1));
    if (nextBtn) nextBtn.addEventListener('click', () => loadModelByIndex(currentIndex + 1, 1));

    function updateRotateButtonState() {
        if (!rotateBtn || !controls) return;
        const active = Boolean(controls.autoRotate);
        rotateBtn.classList.toggle('cad-tool-btn--active', active);
        rotateBtn.setAttribute('aria-pressed', String(active));
    }

    function toggleAutoRotate() {
        if (!controls) return;
        controls.autoRotate = !controls.autoRotate;
        updateRotateButtonState();
    }

    function toggleWireframe() {
        isWireframeMode = !isWireframeMode;
        cadMaterial.wireframe = isWireframeMode;
        cadMaterial.transparent = isWireframeMode;
        cadMaterial.opacity = isWireframeMode ? 0.32 : 1.0;
        const isDark = document.documentElement.classList.contains('dark');
        edgesMaterial.opacity = isWireframeMode ? 0.85 : (isDark ? 0.5 : 0.45);
        if (wireframeBtn) {
            wireframeBtn.classList.toggle('cad-tool-btn--active', isWireframeMode);
            wireframeBtn.setAttribute('aria-pressed', String(isWireframeMode));
        }
    }

    function resetCameraView() {
        camera.position.copy(DEFAULT_CAMERA_POS);
        if (controls) {
            controls.target.set(0, 0, 0);
            controls.update();
        }
    }

    updateRotateButtonState();
    if (rotateBtn) rotateBtn.addEventListener('click', toggleAutoRotate);
    if (wireframeBtn) wireframeBtn.addEventListener('click', toggleWireframe);
    if (resetBtn) resetBtn.addEventListener('click', resetCameraView);

    canvas.addEventListener('dblclick', resetCameraView);

    // Клавіатура працює ТІЛЬКИ коли Секція 07 у полі зору і немає відкритих модалок
    window.addEventListener('keydown', (e) => {
        if (!isSectionVisible || document.querySelector('.is-open')) return;
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        if (e.key === 'ArrowRight') {
            loadModelByIndex(currentIndex + 1, 1);
        } else if (e.key === 'ArrowLeft') {
            loadModelByIndex(currentIndex - 1, -1);
        } else if (e.key === ' ') {
            if (activeTag === 'BUTTON' || activeTag === 'A') return;
            toggleAutoRotate();
            e.preventDefault();
        }
    });

    function onResize() {
        const s = getContainerSize();
        if (s.w === 0 || s.h === 0) return;
        camera.fov = getAdaptiveFov(s.w);
        camera.aspect = s.w / s.h;
        camera.updateProjectionMatrix();
        renderer.setSize(s.w, s.h);
    }

    if ('ResizeObserver' in window) {
        new ResizeObserver(onResize).observe(container);
    }
    window.addEventListener('resize', onResize, { passive: true });

    function startLoop() {
        if (rafId !== null || !isSectionVisible || document.hidden) return;
        rafId = requestAnimationFrame(animate);
    }

    function stopLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function animate() {
        rafId = null;
        if (!isSectionVisible || document.hidden) return;

        if (activeSlide) {
            const elapsed = performance.now() - activeSlide.startTime;
            const t = Math.min(1.0, elapsed / activeSlide.duration);
            const p = 1 - Math.pow(1 - t, 3);

            if (activeSlide.outgoingGroup) {
                activeSlide.outgoingGroup.position.lerpVectors(
                    activeSlide.outgoingStart,
                    activeSlide.outgoingEnd,
                    p
                );
            }
            activeSlide.incomingGroup.position.lerpVectors(
                activeSlide.incomingStart,
                activeSlide.incomingEnd,
                p
            );
            currentGridY = activeSlide.startGridY + (activeSlide.endGridY - activeSlide.startGridY) * p;
            if (gridHelper) gridHelper.position.y = currentGridY;

            if (t >= 1.0) {
                if (activeSlide.outgoingGroup) scene.remove(activeSlide.outgoingGroup);
                activeSlide.incomingGroup.position.set(0, 0, 0);
                currentGridY = activeSlide.endGridY;
                if (gridHelper) gridHelper.position.y = currentGridY;
                activeSlide = null;
            }
        }

        if (controls) controls.update();
        renderer.render(scene, camera);

        rafId = requestAnimationFrame(animate);
    }

    // Автоматична пауза WebGL поза viewport і при перемиканні вкладки
    observeVisibility(section7, {
        rootMargin: '150px 0px',
        onEnter: () => {
            isSectionVisible = true;
            startLoop();
        },
        onLeave: () => {
            isSectionVisible = false;
            stopLoop();
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else startLoop();
    });

    startLoop();
    loadModelByIndex(0, 0);
}
