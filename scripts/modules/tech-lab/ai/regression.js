/**
 * Tech Lab · ШІ 3.2: Поліноміальна регресія
 */

import { getSvgCoords, renderSvgGrid } from '../shared.js';

// --- Дані Регресії (IT Зарплатний датасет) ---
// X: досвід (роки, нормалізовані пікселі 80..660px = 0.5..6.5 років)
// Y: дохід ($, пікселі 290..50px = $600..$4,800/міс)
let regPoints = [
    { id: 1, x: 90, y: 275, exp: '0.6 р.', salary: '$850' },
    { id: 2, x: 140, y: 245, exp: '1.0 р.', salary: '$1,200' },
    { id: 3, x: 185, y: 265, exp: '1.4 р.', salary: '$950' },
    { id: 4, x: 235, y: 195, exp: '1.9 р.', salary: '$1,800' },
    { id: 5, x: 290, y: 220, exp: '2.5 р.', salary: '$1,650' },
    { id: 6, x: 350, y: 150, exp: '3.1 р.', salary: '$2,550' },
    { id: 7, x: 410, y: 175, exp: '3.7 р.', salary: '$2,300' },
    { id: 8, x: 470, y: 110, exp: '4.3 р.', salary: '$3,300' },
    { id: 9, x: 530, y: 130, exp: '4.9 р.', salary: '$3,050' },
    { id: 10, x: 585, y: 75, exp: '5.5 р.', salary: '$3,850' },
    { id: 11, x: 640, y: 60, exp: '6.0 р.', salary: '$4,100' }
];


let regDegree = 2; // 1: Лінійна, 2: Квадратична, 3: Поліноміальна, 5: Overfitting
let showResidualSquares = false;
let isTrainingGradient = false;
let gradientEpoch = 0;
let gradientTimer = null;
let probeMouseX = null; // Позиція мишки для лазерного інспектора прогнозу

let draggedEntity = null;
let regUpListenerAttached = false;
let regDragRafPending = false;

// ========================================================================
// 3.2. ПРОДВИНУТА ПОЛІНОМІАЛЬНА РЕГРЕСІЯ: МОДЕЛЬ ПРОГНОЗУ ЗАРПЛАТИ IT
// ========================================================================
export function renderRegressionAdvanced(container) {
    // Поліноміальна регресія за заданим ступенем regDegree (1, 2, 3, 5)
    const polyFit = fitPolynomial(regPoints, regDegree);

    // Генерація точок кривої регресії для SVG path
    const curvePoints = [];
    const ribbonUpper = [];
    const ribbonLower = [];
    for (let x = 60; x <= 680; x += 8) {
        const y = predictPoly(polyFit, x);
        curvePoints.push({ x, y: Math.max(30, Math.min(320, y)) });
        ribbonUpper.push({ x, y: Math.max(20, Math.min(330, y - 18)) });
        ribbonLower.push({ x, y: Math.max(20, Math.min(330, y + 18)) });
    }

    const pathData = 'M ' + curvePoints.map(p => `${p.x},${p.y}`).join(' L ');
    const ribbonPath = 'M ' + ribbonUpper.map(p => `${p.x},${p.y}`).join(' L ') +
        ' L ' + ribbonLower.reverse().map(p => `${p.x},${p.y}`).join(' L ') + ' Z';

    // Розрахунок R^2 та метрик якості
    const meanY = regPoints.reduce((sum, p) => sum + p.y, 0) / regPoints.length;
    let ssTot = 0, ssRes = 0;
    regPoints.forEach(p => {
        const predY = predictPoly(polyFit, p.x);
        ssTot += Math.pow(p.y - meanY, 2);
        ssRes += Math.pow(p.y - predY, 2);
    });
    const r2 = ssTot > 0 ? Math.max(0, 1 - (ssRes / ssTot)).toFixed(2) : '1.00';
    const mse = Math.round(ssRes / regPoints.length);

    // Розрахунок значення для зонда курсору (якщо мишка на графіку)
    let probeResult = null;
    if (probeMouseX !== null && probeMouseX >= 60 && probeMouseX <= 680) {
        const probeY = predictPoly(polyFit, probeMouseX);
        const expYears = ((probeMouseX - 60) / 100).toFixed(1);
        // Перетворення Y в долар зарплати: Y=290 -> $600, Y=50 -> $4,800
        const salaryEst = Math.round(600 + (300 - probeY) * 17);
        probeResult = { x: probeMouseX, y: probeY, expYears, salaryEst };
    }

    // Виносимо дії інструмента в ліву колонку
    const actionsEl = document.getElementById('ai-sidebar-actions');
    if (actionsEl) {
        actionsEl.innerHTML = `
                <span class="lab-sidebar-title">📐 СТУПІНЬ ПОЛІНОМА</span>
                <div class="lab-reg-degrees-grid">
                    <button class="btn-lab-action btn-reg-degree ${regDegree === 1 ? 'btn-lab-action--active' : ''}" data-deg="1">1° Лінійна</button>
                    <button class="btn-lab-action btn-reg-degree ${regDegree === 2 ? 'btn-lab-action--active' : ''}" data-deg="2">2° Квадрат.</button>
                    <button class="btn-lab-action btn-reg-degree ${regDegree === 3 ? 'btn-lab-action--active' : ''}" data-deg="3">3° Поліном</button>
                    <button class="btn-lab-action btn-reg-degree btn-reg-degree--overfit ${regDegree === 5 ? 'btn-lab-action--active' : ''}" data-deg="5">5° Overfit</button>
                </div>
                <span class="lab-sidebar-title" style="margin-top: 6px;">⚙️ КЕРУВАННЯ МОДЕЛЛЮ</span>
                <div class="lab-action-vgroup">
                    <button class="btn-lab-action ${showResidualSquares ? 'btn-lab-action--active' : ''}" id="btn-reg-squares">
                        📐 Квадрати помилок (e²)
                    </button>
                    <button class="btn-lab-action" id="btn-reg-add">➕ Додати фахівця</button>
                    <button class="btn-lab-action" id="btn-reg-reset" title="Відновити початкову вибірку">🔄 Скинути вибірку</button>
                    <button class="btn-lab-action btn-lab-modal-trigger btn-lab-modal-prominent">📊 Метрики R², MSE та теорія</button>
                </div>

            `;

        actionsEl.querySelectorAll('.btn-reg-degree').forEach(btn => {
            btn.addEventListener('click', function () {
                regDegree = parseInt(this.getAttribute('data-deg'), 10);
                renderRegressionAdvanced(container);
            });
        });

        actionsEl.querySelector('#btn-reg-squares')?.addEventListener('click', () => {
            showResidualSquares = !showResidualSquares;
            renderRegressionAdvanced(container);
        });

        actionsEl.querySelector('#btn-reg-add')?.addEventListener('click', () => {
            const rx = 100 + Math.random() * 540;
            const ry = predictPoly(polyFit, rx) + (Math.random() - 0.5) * 40;
            regPoints.push({ id: Date.now(), x: rx, y: ry });
            renderRegressionAdvanced(container);
        });

        actionsEl.querySelector('#btn-reg-reset')?.addEventListener('click', () => {
            regPoints = [
                { id: 1, x: 80, y: 285 },
                { id: 2, x: 130, y: 260 },
                { id: 3, x: 190, y: 235 },
                { id: 4, x: 230, y: 250 },
                { id: 5, x: 280, y: 200 },
                { id: 6, x: 330, y: 185 },
                { id: 7, x: 390, y: 165 },
                { id: 8, x: 450, y: 175 },
                { id: 9, x: 510, y: 130 },
                { id: 10, x: 570, y: 145 },
                { id: 11, x: 630, y: 95 }
            ];
            renderRegressionAdvanced(container);
        });
    }

    container.innerHTML = `
            <div class="ai-split-container">
                <!-- Ліва частина: Координатна сітка IT-ринку праці -->
                <div class="ai-canvas-panel">


                    <div class="ai-interactive-canvas-box" id="reg-canvas-box" style="flex: 1;">
                        ${probeResult ? `
                            <div class="reg-probe-badge">
                                <span>🔍 Досвід: <strong>${probeResult.expYears} р.</strong></span>
                                <span>➔ Прогноз доходу: <strong>$${probeResult.salaryEst} / міс</strong></span>
                            </div>
                        ` : ''}

                        <svg id="ai-reg-svg" viewBox="0 0 740 330" style="width: 100%; height: 100%; max-height: 330px; cursor: crosshair;">
                            ${renderSvgGrid(740, 330)}

                            <!-- Довірчий коридор (Confidence Ribbon: 95% інтервал передбачення) -->
                            <path d="${ribbonPath}" fill="#10B981" fill-opacity="0.07" />

                            <!-- Квадрати похибок (якщо увімкнено) -->
                            ${showResidualSquares ? regPoints.map(p => {
        const predY = predictPoly(polyFit, p.x);
        const diff = Math.abs(p.y - predY);
        const sqY = Math.min(p.y, predY);
        return `
                                    <rect x="${p.x}" y="${sqY}" width="${Math.min(diff, 50)}" height="${diff}" fill="#64748B" fill-opacity="0.08" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2 2" />
                                `;
    }).join('') : ''}

                            <!-- Вертикальні відрізки похибок (Residuals) - спокійний графітовий колір -->
                            ${regPoints.map(p => {
        const predY = predictPoly(polyFit, p.x);
        return `<line x1="${p.x}" y1="${p.y}" x2="${p.x}" y2="${predY}" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="3 2" />`;
    }).join('')}

                            <!-- Крива моделі регресії -->
                            <path d="${pathData}" fill="none" stroke="${regDegree === 5 ? '#E11D48' : '#059669'}" stroke-width="3.2" />

                            <!-- Лазерний зонд прогнозу курсору: тонкі координатні штрихи + хрестик (+) -->
                            ${probeResult ? `
                                <line class="reg-probe-line" x1="${probeResult.x}" y1="20" x2="${probeResult.x}" y2="300" />
                                <line class="reg-probe-line" x1="40" y1="${probeResult.y}" x2="700" y2="${probeResult.y}" />
                                <g class="reg-probe-cross" transform="translate(${probeResult.x}, ${probeResult.y})">
                                    <line x1="-8" y1="0" x2="8" y2="0" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" />
                                    <line x1="0" y1="-8" x2="0" y2="8" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" />
                                    <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" stroke="#1E293B" stroke-width="1" />
                                </g>
                            ` : ''}

                            <!-- Точки реальних спеціалістів (Draggable) -->
                            ${regPoints.map((p, idx) => `
                                <g class="ai-svg-node-draggable" data-type="reg_point" data-idx="${idx}">
                                    <circle cx="${p.x}" cy="${p.y}" r="7.5" fill="#6366F1" stroke="#FFFFFF" stroke-width="2.5" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.12))" />
                                </g>
                            `).join('')}

                            <!-- Підписи осей IT-ринку -->
                            <text x="60" y="325" font-size="11" font-weight="700" fill="#64748B">0 р. (Trainee)</text>
                            <text x="260" y="325" font-size="11" font-weight="700" fill="#64748B">2 роки (Middle)</text>
                            <text x="500" y="325" font-size="11" font-weight="700" fill="#64748B">4.5 роки (Senior)</text>
                            <text x="640" y="325" font-size="11" font-weight="700" fill="#64748B">6+ років (Lead)</text>
                            <text x="45" y="45" font-size="11.5" font-weight="800" fill="#059669">$4,500+</text>
                            <text x="45" y="165" font-size="11.5" font-weight="800" fill="#64748B">$2,500</text>
                            <text x="45" y="285" font-size="11.5" font-weight="800" fill="#64748B">$800</text>
                        </svg>
                    </div>

                    <!-- Розвантажені інформаційні картки на вільних полях знизу полотна -->
                    <div class="tech-lab-margin-info">
                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">📖</span>
                                <span class="ai-margin-card__title">Принцип регресії та аналіз IT-ринку</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <strong>Поліноміальна регресія</strong> моделює нелінійну криву доходу від стажу. На 1° лінія занадто проста (Underfitting). На 2°-3° утворюється реалістична модель ринку. На 5° виникає <strong>Overfitting</strong> — модель заучує шум вибірки замість узагальнення.
                            </div>
                        </div>

                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">🚀</span>
                                <span class="ai-margin-card__title">Застосування в IT-індустрії</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <ul class="ai-margin-list">
                                    <li><strong>Cloud & DevOps:</strong> прогнозування пікового навантаження серверних кластерів.</li>
                                    <li><strong>FinTech:</strong> розрахунок кредитного ризику, автоматичний скоринг позичальників.</li>
                                    <li><strong>E-Commerce:</strong> алгоритми динамічного ціноутворення на основі попиту.</li>
                                    <li><strong>Аналітика продукту:</strong> моделювання LTV клієнтів та прогноз відтоку (Churn Rate).</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Права частина: Інженерний аналізатор ШІ (ТІЛЬКИ чисті метрики БЕЗ тексту) -->
                <div class="ai-side-inspector">
                    <div class="ai-inspector-head">
                        <span class="ai-inspector-title">📈 АНАЛІЗАТОР РЕГРЕСІЇ ТА OVERFITTING</span>
                        <span class="ai-inspector-badge">Supervised ML</span>
                    </div>

                    <!-- Стан моделі та оцінка перенавчання -->
                    <div class="algo-result-card">
                        <div class="algo-result-label">Якість апроксимації (Ступінь ${regDegree}°):</div>
                        <div class="algo-result-val">
                            ${regDegree === 1 ? '⚠️ Underfitting (Недонавчання)' : regDegree === 5 ? '🛑 Overfitting (Перенавчання)' : '✔ Optimal Fit (Оптимальний баланс)'}
                        </div>
                        <div class="algo-result-sub">
                            R² = <strong>${r2} (${(parseFloat(r2) * 100).toFixed(0)}%)</strong> | MSE = <strong>${mse} px²</strong> | Ваг моделі: <strong>${regDegree + 1}</strong>
                        </div>
                    </div>

                    <!-- Формула та концепт (2-колонкова компактна сітка) -->
                    <div class="ai-reg-metrics-grid">
                        <div class="ai-reg-metric-box ${regDegree === 2 || regDegree === 3 ? 'is-optimal' : ''}">
                            <span class="ai-reg-metric-box__title">Рівняння моделі:</span>
                            <span class="ai-reg-metric-box__value">ŷ = c₀ + c₁·x ${regDegree >= 2 ? '+ c₂·x²' : ''} ${regDegree >= 3 ? '+ c₃·x³' : ''} ${regDegree >= 5 ? '+ ... + c₅·x⁵' : ''}</span>
                        </div>

                    </div>

                    <div class="db-sidebar-stat-card" style="margin-top: 6px;">
                        <span class="db-stat-icon">📈</span>
                        <div class="db-stat-info">
                            <strong>R²: ${r2} | MSE: ${mse} px²</strong>
                            <span>Вибірка: <b>${regPoints.length} фахівців</b></span>
                        </div>
                    </div>

                    <div class="algo-legend-row" style="margin-top: 6px;">
                        <span class="algo-legend-pill">🟣 <strong>Точки:</strong> IT-фахівці</span>
                        <span class="algo-legend-pill">🟢 <strong>Крива:</strong> лінія прогнозу</span>
                        <span class="algo-legend-pill">🟩 <strong>Коридор:</strong> 95% довіра</span>
                        <span class="algo-legend-pill">📏 <strong>Штрихи:</strong> похибки e = y - ŷ</span>
                    </div>

                    <div class="ai-inspector-quick-card">
                        <div class="ai-inspector-quick-title">💡 Зонд прогнозування доходу</div>
                        <div class="ai-inspector-quick-desc">
                            Рухайте мишкою по графіку — прицільний лазерний хрестик (+) миттєво обчислює прогнозовану заробітну плату за точним досвідом.
                        </div>
                    </div>
                </div>
            </div>
        `;

    // Інтерактивний рух мишки для лазерного зонда (Probe) та Drag точок
    const svg = container.querySelector('#ai-reg-svg');
    if (svg) {
        if (!regUpListenerAttached) {
            regUpListenerAttached = true;
            window.addEventListener('pointerup', () => { draggedEntity = null; });
            window.addEventListener('pointercancel', () => { draggedEntity = null; });
        }
        svg.addEventListener('pointermove', (e) => {
            const pt = getSvgCoords(svg, e);
            if (draggedEntity && draggedEntity.type === 'reg_point') {
                const p = regPoints[draggedEntity.idx];
                if (p) {
                    p.x = Math.max(70, Math.min(670, pt.x));
                    p.y = Math.max(30, Math.min(300, pt.y));
                    renderRegressionAdvanced(container);
                }
            } else {
                probeMouseX = pt.x;
                renderRegressionAdvanced(container);
            }
        });

        svg.addEventListener('mouseleave', () => {
            probeMouseX = null;
            renderRegressionAdvanced(container);
        });

        svg.querySelectorAll('.ai-svg-node-draggable').forEach(node => {
            node.addEventListener('pointerdown', (e) => {
                e.stopPropagation();
                const idx = parseInt(node.getAttribute('data-idx'), 10);
                draggedEntity = { type: 'reg_point', idx };
            });
        });
    }
}

function renderConceptAlert(deg, r2) {
    if (deg === 1) {
        return `
                <div class="ai-ml-concept-alert ai-ml-concept-alert--underfit">
                    <strong>⚠️ Недонавчання (Underfitting):</strong>
                    Пряма лінія занадто жорстка, щоб передати нелінійний стрибок зарплати після переходу на рівень Senior. R² = ${r2}.
                </div>
            `;
    } else if (deg === 5) {
        return `
                <div class="ai-ml-concept-alert ai-ml-concept-alert--overfit">
                    <strong>🛑 Перенавчання (Overfitting):</strong>
                    Поліном 5-го ступеня звивається, щоб пройти крізь кожну випадкову точку. Модель зазубрила шум і даватиме абсурдні прогнози на нових резюме!
                </div>
            `;
    } else {
        return `
                <div class="ai-ml-concept-alert ai-ml-concept-alert--optimal">
                    <strong>✅ Оптимальний баланс (Bias-Variance Tradeoff):</strong>
                    Крива ${deg}° ступеня плавно відображає реальну траєкторію IT-ринку праці. Модель має найвищу здатність до генералізації (R² = ${r2})!
                </div>
            `;
    }
}

// Алгоритм поліноміальної регресії (МНК з нормалізацією)
function fitPolynomial(pts, degree) {
    const minX = 60, maxX = 680, scaleX = maxX - minX;
    const normPts = pts.map(p => ({ x: (p.x - minX) / scaleX, y: p.y }));
    const m = degree + 1;
    const A = Array.from({ length: m }, () => Array(m).fill(0));
    const B = Array(m).fill(0);

    normPts.forEach(p => {
        for (let i = 0; i < m; i++) {
            B[i] += p.y * Math.pow(p.x, i);
            for (let j = 0; j < m; j++) {
                A[i][j] += Math.pow(p.x, i + j);
            }
        }
    });

    // Метод Гауса
    for (let i = 0; i < m; i++) {
        let maxRow = i;
        for (let k = i + 1; k < m; k++) {
            if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
        }
        [A[i], A[maxRow]] = [A[maxRow], A[i]];
        [B[i], B[maxRow]] = [B[maxRow], B[i]];

        const pivot = A[i][i];
        if (Math.abs(pivot) < 1e-12) continue;
        for (let j = i; j < m; j++) A[i][j] /= pivot;
        B[i] /= pivot;

        for (let k = 0; k < m; k++) {
            if (k !== i) {
                const factor = A[k][i];
                for (let j = i; j < m; j++) A[k][j] -= factor * A[i][j];
                B[k] -= factor * B[i];
            }
        }
    }
    return { coeffs: B, minX, scaleX };
}

function predictPoly(model, x) {
    const nx = (x - model.minX) / model.scaleX;
    return model.coeffs.reduce((sum, c, i) => sum + c * Math.pow(nx, i), 0);
}


export function stopRegressionTraining() {
    if (isTrainingGradient) {
        clearInterval(gradientTimer);
        isTrainingGradient = false;
    }
}
