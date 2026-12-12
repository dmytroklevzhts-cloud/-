/**
 * Tech Lab · ШІ 3.1: K-Means кластеризація
 */

import { getSvgCoords, renderSvgGrid } from '../shared.js';

let kCentroids = [
    { id: 1, x: 190, y: 110, col: '#7C3AED', name: 'Центроїд 1 (Фіолетовий)' },
    { id: 2, x: 380, y: 240, col: '#10B981', name: 'Центроїд 2 (Смарагдовий)' },
    { id: 3, x: 580, y: 120, col: '#3B82F6', name: 'Центроїд 3 (Синій)' }
];

let kPoints = [
    // Кластер 1
    { id: 1, x: 130, y: 80, cluster: 0 }, { id: 2, x: 170, y: 60, cluster: 0 }, { id: 3, x: 210, y: 90, cluster: 0 },
    { id: 4, x: 150, y: 130, cluster: 0 }, { id: 5, x: 220, y: 140, cluster: 0 }, { id: 6, x: 180, y: 150, cluster: 0 },
    // Кластер 2
    { id: 7, x: 340, y: 220, cluster: 1 }, { id: 8, x: 390, y: 260, cluster: 1 }, { id: 9, x: 430, y: 210, cluster: 1 },
    { id: 10, x: 370, y: 280, cluster: 1 }, { id: 11, x: 420, y: 270, cluster: 1 }, { id: 12, x: 350, y: 250, cluster: 1 },
    // Кластер 3
    { id: 13, x: 540, y: 80, cluster: 2 }, { id: 14, x: 590, y: 60, cluster: 2 }, { id: 15, x: 630, y: 100, cluster: 2 },
    { id: 16, x: 560, y: 140, cluster: 2 }, { id: 17, x: 610, y: 150, cluster: 2 }, { id: 18, x: 650, y: 120, cluster: 2 }
];

let activeKPointIdx = 0;
let isKScanning = false;
let kScanTimer = null;


let instantCalcDone = false;
let draggedEntity = null;
let kMeansUpListenerAttached = false;
let kMeansDragRafPending = false;

// ========================================================================
// 3.1. K-MEANS: ПОКРОКОВЕ ОБЧИСЛЕННЯ ВІДСТАНЕЙ + ДИНАМІЧНИЙ РАДІУС ОХОПЛЕННЯ
// ========================================================================
export function renderKMeansAdvanced(container) {
    const activePt = kPoints[activeKPointIdx] || kPoints[0];

    // Точний математичний розрахунок відстаней від activePt до 3 центроїдів
    const d1 = Math.hypot(activePt.x - kCentroids[0].x, activePt.y - kCentroids[0].y);
    const d2 = Math.hypot(activePt.x - kCentroids[1].x, activePt.y - kCentroids[1].y);
    const d3 = Math.hypot(activePt.x - kCentroids[2].x, activePt.y - kCentroids[2].y);

    const minD = Math.min(d1, d2, d3);
    const bestClusterIdx = minD === d1 ? 0 : minD === d2 ? 1 : 2;
    if (!instantCalcDone) {
        activePt.cluster = bestClusterIdx;
    }

    // ДИНАМІЧНИЙ РОЗРАХУНОК РАДІУСА: збільшується на відстань найвіддаленішої точки кластера!
    const dynamicRadii = kCentroids.map((c, cIdx) => {
        const ptsInCluster = kPoints.filter(p => p.cluster === cIdx);
        if (ptsInCluster.length > 0) {
            const maxD = Math.max(...ptsInCluster.map(p => Math.hypot(p.x - c.x, p.y - c.y)));
            return Math.max(38, maxD + 20); // +20px щоб точка гарантовано була всередині
        }
        return 38;
    });

    // Інерція втрат J = sum d^2
    const inertia = kPoints.reduce((sum, p) => {
        const c = kCentroids[p.cluster];
        return sum + Math.pow(p.x - c.x, 2) + Math.pow(p.y - c.y, 2);
    }, 0) / 1000;

    const clusterCounts = [
        kPoints.filter(p => p.cluster === 0).length,
        kPoints.filter(p => p.cluster === 1).length,
        kPoints.filter(p => p.cluster === 2).length
    ];

    // Виносимо дії інструмента в ліву колонку
    const actionsEl = document.getElementById('ai-sidebar-actions');
    if (actionsEl) {
        actionsEl.innerHTML = `
                <span class="lab-sidebar-title">⚡ ДІЇ КЛАСТЕРИЗАЦІЇ</span>
                <div class="lab-action-vgroup">
                    <button class="btn-lab-action" id="btn-k-instant-calc" title="Миттєво закріпити всі точки за найближчими центроїдами">
                        ⚡ Прорахувати всі
                    </button>
                    <button class="btn-lab-action ${isKScanning ? 'btn-lab-action--active' : ''}" id="btn-k-autoscan">
                        ${isKScanning ? '⏸ Зупинити' : '▶ Авто-обчислення'}
                    </button>
                    <button class="btn-lab-action" id="btn-k-next-point">👣 Наступна (P${activeKPointIdx + 1})</button>
                    <button class="btn-lab-action" id="btn-k-recalc-centroids">🎯 Оновити центри мас</button>
                    <button class="btn-lab-action" id="btn-k-shuffle">🎲 Нова вибірка</button>
                    <button class="btn-lab-action btn-lab-modal-trigger btn-lab-modal-prominent">🧠 Формули та аналізатор K-Means</button>
                </div>

            `;

        actionsEl.querySelector('#btn-k-instant-calc')?.addEventListener('click', () => {
            if (isKScanning) {
                clearInterval(kScanTimer);
                isKScanning = false;
            }
            kPoints.forEach(p => {
                const cd1 = Math.hypot(p.x - kCentroids[0].x, p.y - kCentroids[0].y);
                const cd2 = Math.hypot(p.x - kCentroids[1].x, p.y - kCentroids[1].y);
                const cd3 = Math.hypot(p.x - kCentroids[2].x, p.y - kCentroids[2].y);
                const cminD = Math.min(cd1, cd2, cd3);
                p.cluster = cminD === cd1 ? 0 : cminD === cd2 ? 1 : 2;
            });
            instantCalcDone = true;
            renderKMeansAdvanced(container);
        });

        actionsEl.querySelector('#btn-k-next-point')?.addEventListener('click', () => {
            instantCalcDone = false;
            activeKPointIdx = (activeKPointIdx + 1) % kPoints.length;
            renderKMeansAdvanced(container);
        });

        actionsEl.querySelector('#btn-k-autoscan')?.addEventListener('click', () => {
            instantCalcDone = false;
            if (isKScanning) {
                clearInterval(kScanTimer);
                isKScanning = false;
                renderKMeansAdvanced(container);
            } else {
                isKScanning = true;
                renderKMeansAdvanced(container);
                kScanTimer = setInterval(() => {
                    activeKPointIdx = (activeKPointIdx + 1) % kPoints.length;
                    renderKMeansAdvanced(container);
                }, 550);
            }
        });

        actionsEl.querySelector('#btn-k-recalc-centroids')?.addEventListener('click', () => {
            kCentroids.forEach((c, idx) => {
                const pts = kPoints.filter(p => p.cluster === idx);
                if (pts.length > 0) {
                    c.x = pts.reduce((sum, p) => sum + p.x, 0) / pts.length;
                    c.y = pts.reduce((sum, p) => sum + p.y, 0) / pts.length;
                }
            });
            renderKMeansAdvanced(container);
        });

        actionsEl.querySelector('#btn-k-shuffle')?.addEventListener('click', () => {
            kPoints.forEach(p => {
                p.x = 90 + Math.random() * 560;
                p.y = 50 + Math.random() * 250;
            });
            activeKPointIdx = 0;
            instantCalcDone = false;
            renderKMeansAdvanced(container);
        });
    }

    container.innerHTML = `
            <div class="ai-split-container">
                <!-- Ліва частина: Векторна SVG сцена з Drag & Drop -->
                <div class="ai-canvas-panel">
                    <div class="ai-interactive-canvas-box" id="ai-canvas-box" style="flex: 1;">
                        <span class="ai-drag-hint-badge">💡 Радіус кластера охоплює найвіддаленішу точку вибірки</span>
                        <svg id="ai-kmeans-svg" viewBox="0 0 740 330" style="width: 100%; height: 100%; max-height: 330px;">
                            <!-- Сітка -->
                            ${renderSvgGrid(740, 330)}

                            <!-- ДИНАМІЧНІ АРЕАЛИ: радіус строго до найдальшої точки кластера! -->
                            ${kCentroids.map((c, cIdx) => `
                                <circle cx="${c.x}" cy="${c.y}" r="${dynamicRadii[cIdx]}" fill="${c.col}" fill-opacity="0.08" stroke="${c.col}" stroke-opacity="0.38" stroke-dasharray="5 4" style="transition: r 0.25s ease;" />
                            `).join('')}

                            <!-- 3 Промені обчислення відстаней від активної точки до 3 центроїдів -->
                            ${renderDistRay(activePt.x, activePt.y, kCentroids[0].x, kCentroids[0].y, d1, d1 === minD, '#7C3AED', 'd₁')}
                            ${renderDistRay(activePt.x, activePt.y, kCentroids[1].x, kCentroids[1].y, d2, d2 === minD, '#10B981', 'd₂')}
                            ${renderDistRay(activePt.x, activePt.y, kCentroids[2].x, kCentroids[2].y, d3, d3 === minD, '#3B82F6', 'd₃')}

                            <!-- Точки вибірки даних (Draggable) -->
                            ${kPoints.map((p, idx) => {
        const isSelected = idx === activeKPointIdx;
        const clusterCol = p.cluster === 0 ? '#7C3AED' : p.cluster === 1 ? '#10B981' : '#3B82F6';
        return `
                                    <g class="ai-svg-node-draggable" data-type="point" data-idx="${idx}">
                                        ${isSelected ? `<circle cx="${p.x}" cy="${p.y}" r="16" fill="none" stroke="${clusterCol}" stroke-width="2.5" stroke-dasharray="4 3" opacity="0.85"><animateTransform attributeName="transform" type="rotate" from="0 ${p.x} ${p.y}" to="360 ${p.x} ${p.y}" dur="4s" repeatCount="indefinite"/></circle>` : ''}
                                        <circle cx="${p.x}" cy="${p.y}" r="${isSelected ? '9' : '7.5'}" fill="${clusterCol}" stroke="#FFFFFF" stroke-width="2.5" filter="drop-shadow(0 2px 5px rgba(0,0,0,0.15))" />
                                        <text x="${p.x}" y="${p.y - 12}" font-size="11" font-weight="800" fill="var(--color-text-muted)" text-anchor="middle">P${idx + 1}</text>
                                    </g>
                                `;
    }).join('')}

                            <!-- Центроїди (Зірки, Draggable) -->
                            ${kCentroids.map((c, cIdx) => `
                                <g class="ai-svg-node-draggable" data-type="centroid" data-idx="${cIdx}">
                                    <circle cx="${c.x}" cy="${c.y}" r="20" fill="${c.col}" stroke="#FFFFFF" stroke-width="3" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.22))" />
                                    <text x="${c.x}" y="${c.y + 5}" font-size="15" font-weight="900" fill="#FFFFFF" text-anchor="middle">★</text>
                                    <text x="${c.x}" y="${c.y + 35}" font-size="11.5" font-weight="800" fill="${c.col}" text-anchor="middle">C${cIdx + 1} (R: ${Math.round(dynamicRadii[cIdx])}px)</text>
                                </g>
                            `).join('')}
                        </svg>
                    </div>

                    <!-- Розвантажені інформаційні картки на вільних полях знизу полотна -->
                    <div class="tech-lab-margin-info">
                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">📖</span>
                                <span class="ai-margin-card__title">Принцип роботи та розрахунок відстаней</span>
                            </div>
                            <div class="ai-margin-card__body">
                                Алгоритм групує нерозмічені вектори у <strong>K=3</strong> кластери. Кожна точка закріплюється за найближчим центроїдом за Евклідовою метрикою:  <br><code>d = √((x - x_c)² + (y - y_c)²)</code>.
                            </div>
                        </div>

                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">🚀</span>
                                <span class="ai-margin-card__title">Застосування в IT-індустрії</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <ul class="ai-margin-list">
                                    <li><strong>Сегментація клієнтів:</strong> персоналізація пропозицій у CRM (HubSpot, Salesforce).</li>
                                    <li><strong>Рекомендаційні системи:</strong> вектори вподобань слухачів (Spotify, Netflix).</li>
                                    <li><strong>Комп'ютерний зір:</strong> квантування колірної палітри та стиснення зображень.</li>
                                    <li><strong>FinTech безпека:</strong> детекція фінансових аномалій (Fraud Detection).</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Права частина: Інженерний аналізатор ШІ (ТІЛЬКИ чисті метрики БЕЗ тексту) -->
                <div class="ai-side-inspector">
                    <div class="ai-inspector-head">
                        <span class="ai-inspector-title">🧠 АНАЛІЗАТОР КЛАСТЕРИЗАЦІЇ K-MEANS</span>
                        <span class="ai-inspector-badge">Unsupervised ML</span>
                    </div>

                    <!-- Результат обчислення -->
                    <div class="algo-result-card">
                        ${instantCalcDone ? `
                            <div class="algo-result-label">Результат миттєвого прорахунку:</div>
                            <div class="algo-result-val">✔ Усі 18 точок вибірки кластеризовано!</div>
                            <div class="algo-result-sub">
                                Кластер 1: <strong>${clusterCounts[0]}</strong> | Кластер 2: <strong>${clusterCounts[1]}</strong> | Кластер 3: <strong>${clusterCounts[2]}</strong> | Інерція: <strong>${inertia.toFixed(1)}</strong>
                            </div>
                        ` : `
                            <div class="algo-result-label">Активна точка P${activeKPointIdx + 1} (${Math.round(activePt.x)}, ${Math.round(activePt.y)}):</div>
                            <div class="algo-result-val">min(d₁, d₂, d₃) = <strong>${minD.toFixed(1)} px</strong></div>
                            <div class="algo-result-sub">
                                ➔ Закріплено за: <strong>${kCentroids[bestClusterIdx].name}</strong> (R: ${Math.round(dynamicRadii[bestClusterIdx])}px)
                            </div>
                        `}
                    </div>

                    <!-- 3 Евклідові відстані (3-стовпчикова компактна сітка) -->
                    <div class="ai-dist-comparison-grid">
                        <div class="ai-dist-card ${bestClusterIdx === 0 ? 'is-winner' : ''}">
                            <div class="ai-dist-card__header">
                                <span>C₁ (Фіолет)</span>
                                ${bestClusterIdx === 0 ? '<span>✔ MIN</span>' : ''}
                            </div>
                            <div class="ai-dist-card__val">${d1.toFixed(1)} px</div>
                        </div>
                        <div class="ai-dist-card ${bestClusterIdx === 1 ? 'is-winner' : ''}">
                            <div class="ai-dist-card__header">
                                <span>C₂ (Зелений)</span>
                                ${bestClusterIdx === 1 ? '<span>✔ MIN</span>' : ''}
                            </div>
                            <div class="ai-dist-card__val">${d2.toFixed(1)} px</div>
                        </div>
                        <div class="ai-dist-card ${bestClusterIdx === 2 ? 'is-winner' : ''}">
                            <div class="ai-dist-card__header">
                                <span>C₃ (Синій)</span>
                                ${bestClusterIdx === 2 ? '<span>✔ MIN</span>' : ''}
                            </div>
                            <div class="ai-dist-card__val">${d3.toFixed(1)} px</div>
                        </div>
                    </div>

                    <div class="db-sidebar-stat-card" style="margin-top: 6px;">
                        <span class="db-stat-icon">📊</span>
                        <div class="db-stat-info">
                            <strong>Вибірка: ${kPoints.length} точок</strong>
                            <span>Інерція втрат J: <b>${inertia.toFixed(1)}</b></span>
                        </div>
                    </div>

                    <div class="algo-legend-row" style="margin-top: 6px;">
                        <span class="algo-legend-pill"> ★ <strong>Зірки (C₁..C₃):</strong> центроїди</span>
                        <span class="algo-legend-pill">🟣 <strong>Точки (P₁..P₁₈):</strong> дані вибірки</span>
                        <span class="algo-legend-pill">⭕ <strong>Пунктир:</strong> межі радіусів R</span>
                    </div>

                    <div class="ai-inspector-quick-card">
                        <div class="ai-inspector-quick-title">💡 Інтерактивне перетягування</div>
                        <div class="ai-inspector-quick-desc">
                            Перетягуйте мишкою зірки-центроїди або точки вибірки — радіуси охоплення та Евклідові промені оновлюються на сітці наживо.
                        </div>
                    </div>
                </div>
            </div>
        `;

    setupKMeansDragAndClick(container);
}

function renderDistRay(x1, y1, x2, y2, dist, isMin, col, label) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const strokeW = isMin ? '3.5' : '1.5';
    const strokeOp = isMin ? '0.95' : '0.4';

    return `
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${strokeW}" stroke-opacity="${strokeOp}" ${isMin ? '' : 'stroke-dasharray="5 4"'} />
            <rect x="${mx - 24}" y="${my - 11}" width="48" height="22" rx="5" fill="#FFFFFF" stroke="${col}" stroke-width="${isMin ? '2' : '1.2'}" filter="drop-shadow(0 1px 3px rgba(0,0,0,0.1))" />
            <text x="${mx}" y="${my + 4.5}" font-size="11" font-weight="800" fill="${col}" text-anchor="middle">${label}: ${Math.round(dist)}</text>
        `;
}

function setupKMeansDragAndClick(container) {
    const svg = container.querySelector('#ai-kmeans-svg');
    if (!svg) return;

    svg.querySelectorAll('.ai-svg-node-draggable').forEach(node => {
        node.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            const type = node.getAttribute('data-type');
            const idx = parseInt(node.getAttribute('data-idx'), 10);
            draggedEntity = { type, idx };
            if (type === 'point') {
                activeKPointIdx = idx;
                instantCalcDone = false;
            }
        });

        node.addEventListener('click', (e) => {
            const type = node.getAttribute('data-type');
            const idx = parseInt(node.getAttribute('data-idx'), 10);
            if (type === 'point') {
                activeKPointIdx = idx;
                instantCalcDone = false;
                renderKMeansAdvanced(container);
            }
        });
    });

    svg.addEventListener('pointermove', (e) => {
        if (!draggedEntity) return;
        const pt = getSvgCoords(svg, e);
        if (draggedEntity.type === 'centroid') {
            const c = kCentroids[draggedEntity.idx];
            c.x = Math.max(40, Math.min(700, pt.x));
            c.y = Math.max(30, Math.min(320, pt.y));
        } else if (draggedEntity.type === 'point') {
            const p = kPoints[draggedEntity.idx];
            p.x = Math.max(40, Math.min(700, pt.x));
            p.y = Math.max(30, Math.min(320, pt.y));
        }
        if (!kMeansDragRafPending) {
            kMeansDragRafPending = true;
            requestAnimationFrame(() => {
                kMeansDragRafPending = false;
                renderKMeansAdvanced(container);
            });
        }
    });

    if (!kMeansUpListenerAttached) {
        kMeansUpListenerAttached = true;
        window.addEventListener('pointerup', () => { draggedEntity = null; });
        window.addEventListener('pointercancel', () => { draggedEntity = null; });
    }
}



export function stopKMeansScan() {
    if (isKScanning) {
        clearInterval(kScanTimer);
        isKScanning = false;
    }
}
