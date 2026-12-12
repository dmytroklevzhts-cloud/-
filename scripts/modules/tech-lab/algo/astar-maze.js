/**
 * Tech Lab · Алгоритм 4: Лабіринт A*
 */

// ========================================================================
// 4. A* MAZE GRID (ЛАБІРИНТ ТА ЕВРИСТИЧНИЙ ПОШУК A-STAR)
// ========================================================================
const MAZE_COLS = 16;
const MAZE_ROWS = 7;
let mazeWalls = new Set(['3,1', '3,2', '3,3', '3,4', '7,2', '7,3', '7,4', '7,5', '11,1', '11,2', '11,3', '11,4']);
let mazePath = [];
let mazeStatusText = 'Очікує запуску пошуку';

export function initMazeView(container) {
    const actionsEl = document.getElementById('algo-sidebar-actions');
    if (actionsEl) {
        actionsEl.innerHTML = `
                <span class="lab-sidebar-title">🧭 ДІЇ НАВІГАЦІЇ A*</span>
                <div class="lab-action-vgroup">
                    <button class="btn-lab-action btn-lab-action--primary" id="btn-run-astar">
                        ▶ Знайти шлях (A*)
                    </button>
                    <button class="btn-lab-action" id="btn-preset-maze">
                        🎲 Стандартний лабіринт
                    </button>
                    <button class="btn-lab-action" id="btn-clear-walls">
                        🧹 Очистити стіни
                    </button>
                    <button class="btn-lab-action btn-lab-modal-trigger btn-lab-modal-prominent">📖 Евристика A* та аналізатор</button>
                </div>
                <div class="db-sidebar-stat-card" style="margin-top: 4px;">
                    <span class="db-stat-icon">🧭</span>
                    <div class="db-stat-info">
                        <strong>Стін: ${mazeWalls.size} | Шлях: ${mazePath.length ? mazePath.length + ' кр.' : '—'}</strong>
                        <span>Евристика: <b>Manhattan h(n)</b></span>
                    </div>
                </div>
            `;

        actionsEl.querySelector('#btn-clear-walls')?.addEventListener('click', () => {
            mazeWalls.clear();
            mazePath = [];
            mazeStatusText = 'Стіни очищено';
            initMazeView(container);
        });

        actionsEl.querySelector('#btn-preset-maze')?.addEventListener('click', () => {
            mazeWalls = new Set(['3,1', '3,2', '3,3', '3,4', '7,2', '7,3', '7,4', '7,5', '11,1', '11,2', '11,3', '11,4']);
            mazePath = [];
            mazeStatusText = 'Встановлено стандартні перешкоди';
            initMazeView(container);
        });

        actionsEl.querySelector('#btn-run-astar')?.addEventListener('click', () => runAStar(container));
    }

    container.innerHTML = `
            <div class="algo-split-container">
                <!-- Ліва панель: інтерактивна сітка лабіринту -->
                <div class="algo-canvas-panel">
                    <div class="tech-lab-canvas-top-bar">
                        <div class="tech-lab-canvas-title">
                            <span class="tech-lab-canvas-dot"></span>
                            <span>Евристичний пошук A* на сітці лабіринту</span>
                        </div>
                        <div class="tech-lab-canvas-metrics">
                            Стін-перешкод: <strong>${mazeWalls.size}</strong> | Маршрут: <strong>${mazePath.length ? mazePath.length + ' кроків' : '—'}</strong>
                        </div>
                    </div>

                    <div class="algo-canvas-box" style="flex: 1; width: 100%; display: flex; flex-direction: column;">
                        <div class="maze-grid-container" id="maze-grid" style="flex: 1;">
                            ${Array.from({ length: MAZE_ROWS }).map((_, r) => `
                                <div class="maze-row">
                                    ${Array.from({ length: MAZE_COLS }).map((_, c) => {
        const key = `${c},${r}`;
        const isStart = c === 1 && r === 3;
        const isTarget = c === 14 && r === 3;
        const isWall = mazeWalls.has(key);
        const isPath = mazePath.includes(key) && !isStart && !isTarget;

        let cls = 'maze-cell';
        let text = '';
        if (isStart) { cls += ' maze-cell--start'; text = 'A'; }
        else if (isTarget) { cls += ' maze-cell--target'; text = 'B'; }
        else if (isWall) { cls += ' maze-cell--wall'; }
        else if (isPath) { cls += ' maze-cell--path'; }

        return `<div class="${cls}" data-c="${c}" data-r="${r}">${text}</div>`;
    }).join('')}
                                </div>
                            `).join('')}
                        </div>
                        <div style="font-size: 10px; color: #94A3B8; text-align: center; padding: 4px 0 2px;">
                            👆 Клікайте мишкою по клітинках сітки, щоб будувати чи видаляти власні стіни-перешкоди!
                        </div>
                    </div>

                    <!-- Розвантажені інформаційні картки на вільних полях знизу полотна -->
                    <div class="tech-lab-margin-info">
                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">📖</span>
                                <span class="ai-margin-card__title">Принцип роботи та евристика A*</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <strong>Алгоритм A* (A-Star)</strong> знаходить найкоротший шлях, комбінуючи пройдену вартість <code>g(n)</code> та оцінку до цілі <code>h(n)</code>.
                                <div class="algo-legend-row" style="margin-top: 6px;">
                                    <span class="algo-legend-pill">🟢 <strong>A:</strong> старт</span>
                                    <span class="algo-legend-pill">🔴 <strong>B:</strong> фініш</span>
                                    <span class="algo-legend-pill">🟣 <strong>Шлях:</strong> оптимум</span>
                                    <span class="algo-legend-pill">⬛ <strong>Блоки:</strong> стіни</span>
                                </div>
                            </div>
                        </div>

                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">🚀</span>
                                <span class="ai-margin-card__title">Застосування в IT-індустрії</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <ul class="ai-margin-list">
                                    <li><strong>Ігровий ШІ:</strong> навігація юнітів та NPC у StarCraft, GTA, Cyberpunk.</li>
                                    <li><strong>Робототехніка:</strong> планування траєкторій складських роботів Amazon Kiva.</li>
                                    <li><strong>Гео-маршрути:</strong> карти та GPS навігація у міських мережах доріг.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Права панель: інженерний інспектор A* -->
                <div class="algo-side-inspector">
                    <div class="algo-inspector-head">
                        <span class="algo-inspector-title">🧭 АНАЛІЗАТОР ЛАБІРИНТУ (A*)</span>
                        <span class="algo-inspector-badge">Heuristic Pathfinding</span>
                    </div>

                    <!-- Результат пошуку -->
                    <div class="algo-result-card">
                        <div class="algo-result-label">Результат пошуку шляху:</div>
                        <div class="algo-result-val">${mazePath.length ? `Шлях знайдено (${mazePath.length} кроків)` : mazeStatusText}</div>
                        <div class="algo-result-sub">
                            Евристика: <strong>Manhattan h(n)</strong> | Вартість: <strong>f(n) = g(n) + h(n)</strong>
                        </div>
                    </div>

                    <!-- Оціночна функція -->
                    <div class="algo-guide-box">
                        <div class="algo-guide-title">⚡ Евристична оцінка вартості f(n)</div>
                        <div class="algo-guide-text">
                            • <code>g(n)</code> — точна вартість шляху від старту <strong>A</strong> до клітинки <code>n</code>.<br>
                            • <code>h(n)</code> — евристична відстань Мангеттена <code>|Δx| + |Δy|</code> до фінішу <strong>B</strong>.<br>
                            • <code>f(n) = g(n) + h(n)</code> — загальний пріоритет у черзі обходу.
                        </div>
                    </div>

                    <div class="ai-inspector-quick-card">
                        <div class="ai-inspector-quick-title">💡 Інтерактивні стіни</div>
                        <div class="ai-inspector-quick-desc">
                            Клікайте мишкою по клітинках сітки для додавання стін, або оберіть готовий пресет у панелі дій ліворуч.
                        </div>
                    </div>
                </div>
            </div>
        `;

    container.querySelectorAll('.maze-cell').forEach(cell => {
        cell.addEventListener('click', function () {
            const c = parseInt(this.getAttribute('data-c'), 10);
            const r = parseInt(this.getAttribute('data-r'), 10);
            if ((c === 1 && r === 3) || (c === 14 && r === 3)) return;

            const key = `${c},${r}`;
            if (mazeWalls.has(key)) {
                mazeWalls.delete(key);
            } else {
                mazeWalls.add(key);
            }
            mazePath = [];
            mazeStatusText = 'Стіни змінено (натисніть «Знайти шлях»)';
            initMazeView(container);
        });
    });
}

function runAStar(container) {
    const start = { c: 1, r: 3 };
    const target = { c: 14, r: 3 };

    function heuristic(a, b) {
        return Math.abs(a.c - b.c) + Math.abs(a.r - b.r);
    }

    const openSet = [{ ...start, g: 0, f: heuristic(start, target) }];
    const cameFrom = {};
    const gScore = {};
    gScore[`${start.c},${start.r}`] = 0;

    const closedSet = new Set();
    let found = false;

    while (openSet.length > 0) {
        openSet.sort((a, b) => a.f - b.f);
        const current = openSet.shift();
        const currKey = `${current.c},${current.r}`;

        if (current.c === target.c && current.r === target.r) {
            found = true;
            break;
        }

        closedSet.add(currKey);

        const neighbors = [
            { c: current.c + 1, r: current.r },
            { c: current.c - 1, r: current.r },
            { c: current.c, r: current.r + 1 },
            { c: current.c, r: current.r - 1 }
        ];

        for (const n of neighbors) {
            if (n.c < 0 || n.c >= MAZE_COLS || n.r < 0 || n.r >= MAZE_ROWS) continue;
            const nKey = `${n.c},${n.r}`;
            if (mazeWalls.has(nKey) || closedSet.has(nKey)) continue;

            const tentativeG = gScore[currKey] + 1;
            if (tentativeG < (gScore[nKey] !== undefined ? gScore[nKey] : Infinity)) {
                cameFrom[nKey] = current;
                gScore[nKey] = tentativeG;
                const f = tentativeG + heuristic(n, target);
                if (!openSet.some(o => o.c === n.c && o.r === n.r)) {
                    openSet.push({ ...n, g: tentativeG, f });
                }
            }
        }
    }

    if (found) {
        mazePath = [];
        let curr = target;
        while (curr && !(curr.c === start.c && curr.r === start.r)) {
            mazePath.unshift(`${curr.c},${curr.r}`);
            curr = cameFrom[`${curr.c},${curr.r}`];
        }
        mazeStatusText = `✔ Оптимальний маршрут знайдено (${mazePath.length} кроків)`;
    } else {
        mazePath = [];
        mazeStatusText = '❌ Шлях заблоковано стінами! Спробуйте прибрати зайві блоки.';
    }
    initMazeView(container);
}
