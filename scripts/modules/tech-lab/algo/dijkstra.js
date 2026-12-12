/**
 * Tech Lab · Алгоритм 2: Граф Дейкстри
 */

// ========================================================================
// 2. DIJKSTRA GRAPH (СПРОЩЕНА ПАНЕЛЬ РЕЗУЛЬТАТУ + ПОВНЕ ПОЯСНЕННЯ)
// ========================================================================
let dijkstraNodes = [
    { id: 'A', name: 'A', label: 'Сервер (A)', x: 70, y: 175, isStart: true },
    { id: 'B', name: 'B', label: 'Шлюз ЦК (B)', x: 210, y: 75 },
    { id: 'C', name: 'C', label: 'Комутатор 1 (C)', x: 210, y: 275 },
    { id: 'D', name: 'D', label: 'Маршрутизатор (D)', x: 400, y: 65 },
    { id: 'E', name: 'E', label: 'Проксі (E)', x: 400, y: 175 },
    { id: 'F', name: 'F', label: 'Комутатор 2 (F)', x: 400, y: 285 },
    { id: 'G', name: 'G', label: 'Хмара (G)', x: 590, y: 95 },
    { id: 'H', name: 'H', label: 'База даних (H)', x: 590, y: 255 },
    { id: 'T', name: 'T', label: 'IT-Лаб (T)', x: 770, y: 175, isTarget: true }
];

let dijkstraEdges = [
    ['A', 'B', 3], ['A', 'C', 5],
    ['B', 'D', 4], ['B', 'E', 2],
    ['C', 'E', 6], ['C', 'F', 3],
    ['D', 'G', 4], ['E', 'D', 2],
    ['E', 'G', 5], ['E', 'H', 3],
    ['F', 'H', 4], ['G', 'T', 3],
    ['H', 'T', 2], ['D', 'T', 7]
];

let dijkstraTarget = 'T';
let dijkstraStart = 'A';
let dijkstraDraggedNodeId = null;
let dijkstraStartDragX = 0;
let dijkstraStartDragY = 0;
let dijkstraHasMoved = false;
let dijkstraListenersAttached = false;
let dijkstraRafPending = false;

function solveDijkstra(startId, targetId) {
    const nodeIds = dijkstraNodes.map(n => n.id);
    const adj = {};
    nodeIds.forEach(id => { adj[id] = []; });
    dijkstraEdges.forEach(([u, v, w]) => {
        if (adj[u] && adj[v]) {
            adj[u].push({ to: v, weight: w });
            adj[v].push({ to: u, weight: w });
        }
    });

    const dist = {};
    const prev = {};
    const visited = new Set();

    nodeIds.forEach(id => {
        dist[id] = Infinity;
        prev[id] = null;
    });
    dist[startId] = 0;

    while (visited.size < nodeIds.length) {
        let u = null;
        let minDist = Infinity;
        for (const id of nodeIds) {
            if (!visited.has(id) && dist[id] < minDist) {
                minDist = dist[id];
                u = id;
            }
        }

        if (!u || minDist === Infinity) break;
        visited.add(u);
        if (u === targetId) break;

        for (const edge of adj[u]) {
            if (!visited.has(edge.to)) {
                const alt = dist[u] + edge.weight;
                if (alt < dist[edge.to]) {
                    dist[edge.to] = alt;
                    prev[edge.to] = u;
                }
            }
        }
    }

    const path = [];
    let curr = targetId;
    while (curr) {
        path.unshift(curr);
        curr = prev[curr];
    }
    if (path.length && path[0] !== startId) path.length = 0;

    return {
        dist,
        prev,
        path,
        totalDist: dist[targetId] !== Infinity ? dist[targetId] : 0
    };
}

export function initDijkstraView(container) {
    const result = solveDijkstra(dijkstraStart, dijkstraTarget);
    const targetNode = dijkstraNodes.find(n => n.id === dijkstraTarget);

    const actionsEl = document.getElementById('algo-sidebar-actions');
    if (actionsEl) {
        actionsEl.innerHTML = `
                <span class="lab-sidebar-title">🎯 ЦІЛЬОВИЙ ВУЗОЛ</span>
                <div class="dijkstra-target-grid">
                    ${dijkstraNodes.filter(n => n.id !== dijkstraStart).map(n => `
                        <button class="btn-lab-action ${dijkstraTarget === n.id ? 'btn-lab-action--active' : ''} btn-dijkstra-target" data-target="${n.id}">
                            ${n.id}
                        </button>
                    `).join('')}
                </div>
                <span class="lab-sidebar-title" style="margin-top: 8px;">⚙️ МЕРЕЖА</span>
                <div class="lab-action-vgroup">
                    <button class="btn-lab-action" id="btn-dijkstra-rand-weights">🎲 Нові ваги ребер</button>
                    <button class="btn-lab-action" id="btn-dijkstra-reset-pos">🔄 Скинути сітку</button>
                    <button class="btn-lab-action btn-lab-modal-trigger btn-lab-modal-prominent">📖 Теорія графів та аналізатор</button>
                </div>
                <div class="db-sidebar-stat-card" style="margin-top: 4px;">
                    <span class="db-stat-icon">🕸️</span>
                    <div class="db-stat-info">
                        <strong>Ціль: ${targetNode ? targetNode.label : dijkstraTarget}</strong>
                        <span>Шлях: <b>${result.totalDist} од.</b> (${Math.max(0, result.path.length - 1)} кр.)</span>
                    </div>
                </div>
            `;

        actionsEl.querySelectorAll('.btn-dijkstra-target').forEach(btn => {
            btn.onclick = () => {
                dijkstraTarget = btn.getAttribute('data-target');
                initDijkstraView(container);
            };
        });

        actionsEl.querySelector('#btn-dijkstra-rand-weights')?.addEventListener('click', () => {
            dijkstraEdges.forEach(e => {
                e[2] = Math.floor(Math.random() * 8) + 1;
            });
            initDijkstraView(container);
        });

        actionsEl.querySelector('#btn-dijkstra-reset-pos')?.addEventListener('click', () => {
            dijkstraNodes = [
                { id: 'A', name: 'A', label: 'Сервер (A)', x: 70, y: 175, isStart: true },
                { id: 'B', name: 'B', label: 'Шлюз ЦК (B)', x: 210, y: 75 },
                { id: 'C', name: 'C', label: 'Комутатор 1 (C)', x: 210, y: 275 },
                { id: 'D', name: 'D', label: 'Маршрутизатор (D)', x: 400, y: 65 },
                { id: 'E', name: 'E', label: 'Проксі (E)', x: 400, y: 175 },
                { id: 'F', name: 'F', label: 'Комутатор 2 (F)', x: 400, y: 285 },
                { id: 'G', name: 'G', label: 'Хмара (G)', x: 590, y: 95 },
                { id: 'H', name: 'H', label: 'База даних (H)', x: 590, y: 255 },
                { id: 'T', name: 'T', label: 'IT-Лаб (T)', x: 770, y: 175, isTarget: true }
            ];
            initDijkstraView(container);
        });
    }

    container.innerHTML = `
            <div class="algo-split-container">
                <!-- Ліва панель: інтерактивний граф мережі -->
                <div class="algo-canvas-panel">
                    <div class="tech-lab-canvas-top-bar">
                        <div class="tech-lab-canvas-title">
                            <span class="tech-lab-canvas-dot"></span>
                            <span>Топологія графа мережі (Алгоритм Дейкстри)</span>
                        </div>
                        <div class="tech-lab-canvas-metrics">
                            Ціль: <strong>${dijkstraTarget}</strong> | Довжина: <strong>${result.totalDist} од.</strong> | Переходів: <strong>${Math.max(0, result.path.length - 1)}</strong>
                        </div>
                    </div>

                    <div class="algo-canvas-box" style="flex: 1; width: 100%;">
                        <svg id="dijkstra-svg" viewBox="0 0 850 330" style="width: 100%; height: 100%; cursor: default; user-select: none; flex: 1;">
                            <defs>
                                <filter id="dijkstra-glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="3" result="blur" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                </filter>
                            </defs>

                            <!-- Ребра графа -->
                            <g id="dijkstra-edges-group">
                                ${dijkstraEdges.map(([uId, vId, w]) => {
        const u = dijkstraNodes.find(n => n.id === uId);
        const v = dijkstraNodes.find(n => n.id === vId);
        if (!u || !v) return '';

        const inPath = result.path.length > 1 &&
            result.path.some((node, i) =>
                (result.path[i] === uId && result.path[i + 1] === vId) ||
                (result.path[i] === vId && result.path[i + 1] === uId)
            );

        const mx = (u.x + v.x) / 2;
        const my = (u.y + v.y) / 2;

        return `
                                        <g class="dijkstra-edge-item">
                                            ${inPath ? `
                                                <line x1="${u.x}" y1="${u.y}" x2="${v.x}" y2="${v.y}"
                                                      stroke="#DDD6FE" stroke-width="8" stroke-linecap="round" filter="url(#dijkstra-glow)" />
                                            ` : ''}
                                            <line x1="${u.x}" y1="${u.y}" x2="${v.x}" y2="${v.y}"
                                                  stroke="${inPath ? '#7C3AED' : '#CBD5E1'}"
                                                  stroke-width="${inPath ? '3.5' : '2'}"
                                                  ${inPath ? 'stroke-dasharray="8 5" style="animation: dbFlowDash 0.8s linear infinite;"' : ''} />
                                            <rect x="${mx - 11}" y="${my - 9}" width="22" height="18" rx="4"
                                                  fill="#FFFFFF" stroke="${inPath ? '#7C3AED' : '#CBD5E1'}" stroke-width="1.5" />
                                            <text x="${mx}" y="${my + 4}" font-size="10" font-weight="800"
                                                  fill="${inPath ? '#7C3AED' : '#475569'}" text-anchor="middle">${w}</text>
                                        </g>
                                    `;
    }).join('')}
                            </g>

                            <!-- Вершини графа -->
                            <g id="dijkstra-nodes-group">
                                ${dijkstraNodes.map(n => {
        const isStart = n.id === dijkstraStart;
        const isTarget = n.id === dijkstraTarget;
        const inPath = result.path.includes(n.id);
        const distVal = result.dist[n.id] !== Infinity ? result.dist[n.id] : '∞';

        let fill = '#FFFFFF';
        let stroke = '#94A3B8';
        let tf = '#0F172A';

        if (isStart) {
            fill = '#10B981'; stroke = '#059669'; tf = '#FFFFFF';
        } else if (isTarget) {
            fill = '#EF4444'; stroke = '#DC2626'; tf = '#FFFFFF';
        } else if (inPath) {
            fill = '#7C3AED'; stroke = '#6D28D9'; tf = '#FFFFFF';
        }

        return `
                                        <g class="dijkstra-node-group" data-node-id="${n.id}" style="cursor: grab;">
                                            <circle cx="${n.x}" cy="${n.y}" r="21"
                                                    fill="${fill}" stroke="${stroke}" stroke-width="${inPath || isStart || isTarget ? '3' : '2'}"
                                                    filter="drop-shadow(0 2px 5px rgba(0,0,0,0.1))" />
                                            <text x="${n.x}" y="${n.y + 4.5}" font-size="12.5" font-weight="900"
                                                  fill="${tf}" text-anchor="middle" pointer-events="none">${n.name}</text>
                                            <rect x="${n.x - 28}" y="${n.y + 24}" width="56" height="15" rx="3"
                                                  fill="${inPath ? '#F5F3FF' : '#FFFFFF'}" stroke="${inPath ? '#7C3AED' : '#E2E8F0'}" stroke-width="1" />
                                            <text x="${n.x}" y="${n.y + 34.5}" font-size="8.5" font-weight="800"
                                                  fill="${inPath ? '#7C3AED' : '#64748B'}" text-anchor="middle" pointer-events="none">
                                                ${isStart ? 'СТАРТ (0)' : isTarget ? `ЦІЛЬ (${distVal})` : `d: ${distVal}`}
                                            </text>
                                        </g>
                                    `;
    }).join('')}
                            </g>
                        </svg>
                    </div>

                    <!-- Розвантажені інформаційні картки на вільних полях знизу полотна -->
                    <div class="tech-lab-margin-info">
                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">📖</span>
                                <span class="ai-margin-card__title">Принцип роботи та ваги ребер</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <strong>Алгоритм Дейкстри</strong> знаходить оптимальний маршрут у зваженому графі, жадібно обираючи найближчі невідвідані вузли та гарантуючи мінімальну суму ваг ребер.
                                <div class="algo-legend-row" style="margin-top: 6px;">
                                    <span class="algo-legend-pill">🟢 <strong>A:</strong> старт</span>
                                    <span class="algo-legend-pill">🔴 <strong>${dijkstraTarget}:</strong> ціль</span>
                                    <span class="algo-legend-pill">🟣 <strong>Лінія:</strong> шлях</span>
                                    <span class="algo-legend-pill">🔢 <strong>Числа:</strong> ваги</span>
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
                                    <li><strong>Мережева інфраструктура:</strong> маршрутизація <strong>OSPF та IS-IS</strong> у Cisco / Juniper.</li>
                                    <li><strong>Гео-сервіси:</strong> розрахунок авто-маршрутів у Google Maps, Waze та OpenStreetMap.</li>
                                    <li><strong>Ігрові рушії:</strong> побудова навігаційних сіток для ботів (Unreal Engine, Unity).</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Права панель: інженерний інспектор Дейкстри -->
                <div class="algo-side-inspector">
                    <div class="algo-inspector-head">
                        <span class="algo-inspector-title">🕸️ АНАЛІЗАТОР ДЕЙКСТРИ</span>
                        <span class="algo-inspector-badge">Shortest Path</span>
                    </div>

                    <!-- Результат розрахунку -->
                    <div class="algo-result-card">
                        <div class="algo-result-label">Найкоротший шлях (${dijkstraStart} ➔ ${dijkstraTarget}):</div>
                        <div class="algo-result-val">${result.path.join(' ➔ ') || 'Не знайдено'}</div>
                        <div class="algo-result-sub">
                            Сумарна довжина (вага): <strong>${result.totalDist} од.</strong> | Переходів: <strong>${Math.max(0, result.path.length - 1)}</strong>
                        </div>
                    </div>

                    <!-- Покрокова таблиця відстаней -->
                    <div class="algo-guide-box">
                        <div class="algo-guide-title">📊 Найкоротші відстані від Server (A)</div>
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-top: 4px;">
                            ${Object.entries(result.dist).filter(([k]) => k !== 'A').map(([node, d]) => `
                                <div style="padding: 3px 6px; background: var(--color-bg-white); border: 1px solid ${result.path.includes(node) ? 'var(--color-design)' : 'var(--color-border)'}; border-radius: 5px; font-size: 11px; text-align: center;">
                                    <strong>${node}:</strong> ${d !== Infinity ? d : '∞'}
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="ai-inspector-quick-card">
                        <div class="ai-inspector-quick-title">💡 Інтерактивна топологія</div>
                        <div class="ai-inspector-quick-desc">
                            Перетягуйте вершини мишкою по полотну або клікайте на вузли в лівій колонці для миттєвого перерахунку найкоротшого шляху.
                        </div>
                    </div>
                </div>
            </div>
        `;

    // Drag & Drop вузлів графа
    const svg = container.querySelector('#dijkstra-svg');
    if (svg) {
        container.querySelectorAll('.dijkstra-node-group').forEach(g => {
            g.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dijkstraDraggedNodeId = g.getAttribute('data-node-id');
                dijkstraStartDragX = e.clientX;
                dijkstraStartDragY = e.clientY;
                dijkstraHasMoved = false;
            });
        });

        if (!dijkstraListenersAttached) {
            dijkstraListenersAttached = true;

            window.addEventListener('pointermove', (e) => {
                if (!dijkstraDraggedNodeId) return;
                const dSvg = document.getElementById('dijkstra-svg');
                if (!dSvg) return;

                const dx = Math.abs(e.clientX - dijkstraStartDragX);
                const dy = Math.abs(e.clientY - dijkstraStartDragY);
                if (dx > 3 || dy > 3) dijkstraHasMoved = true;

                if (dijkstraHasMoved) {
                    const rect = dSvg.getBoundingClientRect();
                    const scaleX = 850 / rect.width;
                    const scaleY = 330 / rect.height;
                    const x = (e.clientX - rect.left) * scaleX;
                    const y = (e.clientY - rect.top) * scaleY;

                    const node = dijkstraNodes.find(n => n.id === dijkstraDraggedNodeId);
                    if (node) {
                        node.x = Math.max(35, Math.min(815, x));
                        node.y = Math.max(30, Math.min(295, y));
                        if (!dijkstraRafPending) {
                            dijkstraRafPending = true;
                            requestAnimationFrame(() => {
                                dijkstraRafPending = false;
                                const host = document.getElementById('algo-workspace-content');
                                if (host) initDijkstraView(host);
                            });
                        }
                    }
                }
            });

            window.addEventListener('pointerup', () => {
                if (!dijkstraDraggedNodeId) return;
                if (!dijkstraHasMoved) {
                    // Звичайний клік по вершині: обираємо як нову ціль
                    if (dijkstraDraggedNodeId !== dijkstraStart) {
                        dijkstraTarget = dijkstraDraggedNodeId;
                        if (!dijkstraRafPending) {
                            dijkstraRafPending = true;
                            requestAnimationFrame(() => {
                                dijkstraRafPending = false;
                                const host = document.getElementById('algo-workspace-content');
                                if (host) initDijkstraView(host);
                            });
                        }
                    }
                }
                dijkstraDraggedNodeId = null;
                dijkstraHasMoved = false;
            });
        }
    }
}

