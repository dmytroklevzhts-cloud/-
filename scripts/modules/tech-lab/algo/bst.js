/**
 * Tech Lab · Алгоритм 3: Бінарне дерево пошуку (BST)
 */

// ========================================================================
// 3. BINARY SEARCH TREE (BST — ДЕРЕВО БІНАРНОГО ПОШУКУ)
// ========================================================================
let bstKeys = [50, 30, 70, 20, 40, 60, 80, 35, 65];
let bstSearchTarget = 35;
let bstActivePath = [50, 30, 40, 35];
let bstFoundTarget = 35;
let bstTraversalPills = [20, 30, 35, 40, 50, 60, 65, 70, 80];
let bstTraversalName = 'In-Order (Сортована послідовність L-N-R)';

class BstNode {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
        this.depth = 0;
    }
}

function buildBstFromKeys(keys) {
    let root = null;
    function insertNode(curr, val) {
        if (!curr) return new BstNode(val);
        if (val < curr.val) curr.left = insertNode(curr.left, val);
        else if (val > curr.val) curr.right = insertNode(curr.right, val);
        return curr;
    }
    keys.forEach(k => { root = insertNode(root, k); });
    return root;
}

function computeBstPositions(root) {
    if (!root) return;
    function layout(node, depth, minX, maxX) {
        if (!node) return;
        node.depth = depth;
        node.x = (minX + maxX) / 2;
        node.y = 35 + depth * 62;
        layout(node.left, depth + 1, minX, node.x);
        layout(node.right, depth + 1, node.x, maxX);
    }
    layout(root, 0, 40, 810);
}

function getBstHeight(root) {
    if (!root) return 0;
    return 1 + Math.max(getBstHeight(root.left), getBstHeight(root.right));
}

function getBstNodesList(root) {
    const list = [];
    function dfs(node) {
        if (!node) return;
        list.push(node);
        dfs(node.left);
        dfs(node.right);
    }
    dfs(root);
    return list;
}

function getBstInOrder(root) {
    const res = [];
    function traverse(node) {
        if (!node) return;
        traverse(node.left);
        res.push(node.val);
        traverse(node.right);
    }
    traverse(root);
    return res;
}

function getBstPreOrder(root) {
    const res = [];
    function traverse(node) {
        if (!node) return;
        res.push(node.val);
        traverse(node.left);
        traverse(node.right);
    }
    traverse(root);
    return res;
}

function getBstPostOrder(root) {
    const res = [];
    function traverse(node) {
        if (!node) return;
        traverse(node.left);
        traverse(node.right);
        res.push(node.val);
    }
    traverse(root);
    return res;
}

export function initBstView(container) {
    const root = buildBstFromKeys(bstKeys);
    computeBstPositions(root);
    const allNodes = getBstNodesList(root);
    const treeHeight = getBstHeight(root);
    const inOrderArr = getBstInOrder(root);

    const edges = [];
    function collectEdges(node) {
        if (!node) return;
        if (node.left) {
            edges.push({ p: node, c: node.left, dir: '<' });
            collectEdges(node.left);
        }
        if (node.right) {
            edges.push({ p: node, c: node.right, dir: '>' });
            collectEdges(node.right);
        }
    }
    collectEdges(root);

    const actionsEl = document.getElementById('algo-sidebar-actions');
    if (actionsEl) {
        actionsEl.innerHTML = `
                <span class="lab-sidebar-title">➕ ОПЕРАЦІЇ З ДЕРЕВОМ</span>
                <div style="display: flex; gap: 4px; margin-bottom: 4px;">
                    <input type="number" id="bst-input-val" value="${Math.floor(Math.random() * 85) + 10}" min="1" max="99"
                           style="width: 48px; padding: 4px 6px; font-size: 11px; font-weight: 800; border: 1.5px solid #CBD5E1; border-radius: 6px; font-family: ui-monospace, monospace; text-align: center;">
                    <button class="btn-lab-action btn-lab-action--primary" id="btn-bst-add" style="flex: 1; padding: 0 6px; font-size: 11px;">➕ Вставити</button>
                    <button class="btn-lab-action" id="btn-bst-find" style="flex: 1; padding: 0 6px; font-size: 11px;">🔍 Знайти</button>
                </div>
                <span class="lab-sidebar-title" style="margin-top: 6px;">📋 ОБХІД ДЕРЕВА</span>
                <div style="display: flex; gap: 4px; margin-bottom: 4px;">
                    <button class="btn-lab-action" id="btn-bst-inorder" style="flex: 1; padding: 0 4px; font-size: 10.5px; justify-content: center;">In-Order</button>
                    <button class="btn-lab-action" id="btn-bst-preorder" style="flex: 1; padding: 0 4px; font-size: 10.5px; justify-content: center;">Pre-Order</button>
                    <button class="btn-lab-action" id="btn-bst-postorder" style="flex: 1; padding: 0 4px; font-size: 10.5px; justify-content: center;">Post-Order</button>
                </div>
                <span class="lab-sidebar-title" style="margin-top: 6px;">🌲 ПРЕСЕТИ ДАНИХ</span>
                <div class="lab-action-vgroup">
                    <button class="btn-lab-action" id="btn-bst-preset-std">🌳 Збалансоване (9 вузлів)</button>
                    <button class="btn-lab-action" id="btn-bst-preset-large">🌲 Велике (13 вузлів)</button>
                    <button class="btn-lab-action" id="btn-bst-preset-linear">📉 Вироджене (Linear O(n))</button>
                    <button class="btn-lab-action" id="btn-bst-reset">🧹 Очистити дерево</button>
                    <button class="btn-lab-action btn-lab-modal-trigger btn-lab-modal-prominent">📖 Властивості BST та аналізатор</button>
                </div>
                <div class="db-sidebar-stat-card" style="margin-top: 4px;">
                    <span class="db-stat-icon">🌳</span>
                    <div class="db-stat-info">
                        <strong>${allNodes.length} вузлів · Висота ${treeHeight}</strong>
                        <span>Пошук: <b>O(log n)</b> кроків</span>
                    </div>
                </div>
            `;

        const btnAdd = actionsEl.querySelector('#btn-bst-add');
        const inputVal = actionsEl.querySelector('#bst-input-val');
        if (btnAdd && inputVal) {
            btnAdd.onclick = () => {
                const v = parseInt(inputVal.value, 10);
                if (!isNaN(v) && v > 0 && v < 100) executeInsert(v);
            };
        }

        const btnFind = actionsEl.querySelector('#btn-bst-find');
        if (btnFind && inputVal) {
            btnFind.onclick = () => {
                const v = parseInt(inputVal.value, 10);
                if (!isNaN(v)) executeSearch(v);
            };
        }

        actionsEl.querySelector('#btn-bst-inorder')?.addEventListener('click', () => {
            bstTraversalPills = inOrderArr;
            bstTraversalName = 'In-Order Обхід (L-N-R, Сортований ряд)';
            bstActivePath = inOrderArr;
            bstFoundTarget = null;
            initBstView(container);
        });

        actionsEl.querySelector('#btn-bst-preorder')?.addEventListener('click', () => {
            const pre = getBstPreOrder(root);
            bstTraversalPills = pre;
            bstTraversalName = 'Pre-Order Обхід (N-L-R, Прямий порядок)';
            bstActivePath = pre;
            bstFoundTarget = null;
            initBstView(container);
        });

        actionsEl.querySelector('#btn-bst-postorder')?.addEventListener('click', () => {
            const post = getBstPostOrder(root);
            bstTraversalPills = post;
            bstTraversalName = 'Post-Order Обхід (L-R-N, Зворотний порядок)';
            bstActivePath = post;
            bstFoundTarget = null;
            initBstView(container);
        });

        actionsEl.querySelector('#btn-bst-preset-std')?.addEventListener('click', () => {
            bstKeys = [50, 30, 70, 20, 40, 60, 80, 35, 65];
            executeSearch(35);
        });

        actionsEl.querySelector('#btn-bst-preset-large')?.addEventListener('click', () => {
            bstKeys = [50, 25, 75, 15, 35, 65, 85, 10, 20, 30, 40, 60, 90];
            executeSearch(40);
        });

        actionsEl.querySelector('#btn-bst-preset-linear')?.addEventListener('click', () => {
            bstKeys = [15, 25, 35, 45, 55, 65, 75];
            executeSearch(75);
        });

        actionsEl.querySelector('#btn-bst-reset')?.addEventListener('click', () => {
            bstKeys = [50];
            executeSearch(50);
        });
    }

    container.innerHTML = `
            <div class="algo-split-container">
                <!-- Ліва панель: інтерактивне бінарне дерево -->
                <div class="algo-canvas-panel">
                    <div class="tech-lab-canvas-top-bar">
                        <div class="tech-lab-canvas-title">
                            <span class="tech-lab-canvas-dot"></span>
                            <span>Ієрархічне бінарне дерево пошуку (BST)</span>
                        </div>
                        <div class="tech-lab-canvas-metrics">
                            Висота h: <strong>${treeHeight}</strong> | Вузлів n: <strong>${allNodes.length}</strong>
                        </div>
                    </div>

                    <div class="algo-canvas-box" style="flex: 1; width: 100%;">
                        <svg viewBox="0 0 850 280" style="width: 100%; height: 100%; user-select: none; flex: 1;">
                            <defs>
                                <filter id="bst-glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="3" result="blur" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                </filter>
                            </defs>

                            <!-- Гілки дерева -->
                            <g>
                                ${edges.map(e => {
        const inPath = bstActivePath.includes(e.p.val) && bstActivePath.includes(e.c.val);
        const mx = (e.p.x + e.c.x) / 2;
        const my = (e.p.y + e.c.y) / 2;

        return `
                                        <g>
                                            ${inPath ? `
                                                <line x1="${e.p.x}" y1="${e.p.y + 18}" x2="${e.c.x}" y2="${e.c.y - 18}"
                                                      stroke="#DDD6FE" stroke-width="7" stroke-linecap="round" filter="url(#bst-glow)" />
                                            ` : ''}
                                            <line x1="${e.p.x}" y1="${e.p.y + 18}" x2="${e.c.x}" y2="${e.c.y - 18}"
                                                  stroke="${inPath ? '#7C3AED' : '#CBD5E1'}"
                                                  stroke-width="${inPath ? '3.5' : '2'}" />
                                            <rect x="${mx - 8}" y="${my - 8}" width="16" height="15" rx="3"
                                                  fill="#FFFFFF" stroke="${inPath ? '#7C3AED' : '#CBD5E1'}" stroke-width="1" />
                                            <text x="${mx}" y="${my + 3}" font-size="9" font-weight="800"
                                                  fill="${inPath ? '#7C3AED' : '#64748B'}" text-anchor="middle">${e.dir}</text>
                                        </g>
                                    `;
    }).join('')}
                            </g>

                            <!-- Вузли дерева -->
                            <g>
                                ${allNodes.map(node => {
        const inPath = bstActivePath.includes(node.val);
        const isFound = bstFoundTarget === node.val;
        const isRoot = node === root;

        let fill = '#FFFFFF';
        let stroke = '#94A3B8';
        let tf = '#0F172A';

        if (isFound) {
            fill = '#10B981'; stroke = '#059669'; tf = '#FFFFFF';
        } else if (inPath) {
            fill = '#7C3AED'; stroke = '#6D28D9'; tf = '#FFFFFF';
        }

        return `
                                        <g class="bst-node-group" data-val="${node.val}" style="cursor: pointer;">
                                            <circle cx="${node.x}" cy="${node.y}" r="19"
                                                    fill="${fill}" stroke="${stroke}" stroke-width="${isFound || inPath ? '3' : '2'}"
                                                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.08))" />
                                            <text x="${node.x}" y="${node.y + 4.5}" font-size="11.5" font-weight="900"
                                                  fill="${tf}" text-anchor="middle" pointer-events="none">${node.val}</text>
                                            ${isRoot ? `
                                                <rect x="${node.x - 24}" y="${node.y - 32}" width="48" height="13" rx="3" fill="#EDE9FE" />
                                                <text x="${node.x}" y="${node.y - 23}" font-size="8" font-weight="800" fill="#7C3AED" text-anchor="middle">КОРІНЬ</text>
                                            ` : ''}
                                        </g>
                                    `;
    }).join('')}
                            </g>
                        </svg>

                        <!-- Нижня стрічка сортованого масиву -->
                        <div class="bst-traversal-bar">
                            <span style="font-size: 10px; font-weight: 800; color: var(--color-text-muted); white-space: nowrap;">
                                ${bstTraversalName}:
                            </span>
                            ${bstTraversalPills.map(val => `
                                <span class="bst-strip-pill ${bstFoundTarget === val ? 'bst-strip-pill--found' : bstActivePath.includes(val) ? 'bst-strip-pill--active' : ''}">
                                    ${val}
                                </span>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Розвантажені інформаційні картки на вільних полях знизу полотна -->
                    <div class="tech-lab-margin-info">
                        <div class="ai-margin-card">
                            <div class="ai-margin-card__header">
                                <span class="ai-margin-card__icon">📖</span>
                                <span class="ai-margin-card__title">Принцип роботи бінарного дерева</span>
                            </div>
                            <div class="ai-margin-card__body">
                                <strong>BST</strong> зберігає ключі впорядковано: ліві нащадки менші, праві — більші. Це скорочує пошук до <strong>O(log n)</strong>, відсікаючи 50% даних на кожному кроці.
                                <div class="algo-legend-row" style="margin-top: 6px;">
                                    <span class="algo-legend-pill">🟣 <strong>Фіолетовий:</strong> шлях пошуку</span>
                                    <span class="algo-legend-pill">🟢 <strong>Зелений:</strong> знайдений</span>
                                    <span class="algo-legend-pill">📋 <strong>Стрічка:</strong> In-Order ряд</span>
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
                                    <li><strong>Індекси СУБД:</strong> B-Tree індексація у PostgreSQL, MySQL InnoDB.</li>
                                    <li><strong>Компілятори:</strong> абстрактні синтаксичні дерева (AST) у Babel, TypeScript, LLVM.</li>
                                    <li><strong>Файлові системи:</strong> швидке деревоподібне дерево каталогів у NTFS, Ext4, APFS.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Права панель: інженерний інспектор BST -->
                <div class="algo-side-inspector">
                    <div class="algo-inspector-head">
                        <span class="algo-inspector-title">🌳 АНАЛІЗАТОР ДЕРЕВА ПОШУКУ</span>
                        <span class="algo-inspector-badge">O(log n) Search</span>
                    </div>

                    <!-- Результат пошуку -->
                    <div class="algo-result-card">
                        <div class="algo-result-label">Траєкторія порівнянь:</div>
                        <div class="algo-result-val">${bstActivePath.join(' ➔ ') || '—'}</div>
                        <div class="algo-result-sub">
                            ${bstFoundTarget !== null ? `✔ Ключ ${bstFoundTarget} знайдено` : `✔ Повний обхід: ${bstTraversalPills.length} вузлів`} | Порівнянь: <strong>${bstActivePath.length}</strong>
                        </div>
                    </div>

                    <!-- Теоретична складність -->
                    <div class="algo-guide-box">
                        <div class="algo-guide-title">⚡ Складність операцій BST</div>
                        <div class="algo-guide-text">
                            • Пошук у збалансованому дереві: <code>O(log n)</code><br>
                            • Вставка нового елемента: <code>O(log n)</code><br>
                            • Найгірший випадок (вироджене дерево): <code>O(n)</code> (потребує балансування AVL / Red-Black).
                        </div>
                    </div>

                    <div class="ai-inspector-quick-card">
                        <div class="ai-inspector-quick-title">💡 Інтерактивне дерево</div>
                        <div class="ai-inspector-quick-desc">
                            Клікайте по будь-якому вузлу або введіть число ліворуч, щоб спостерігати шлях спусків ліворуч/праворуч наживо.
                        </div>
                    </div>
                </div>
            </div>
        `;

    function executeSearch(targetVal) {
        bstSearchTarget = targetVal;
        bstActivePath = [];
        bstFoundTarget = null;

        let curr = root;
        while (curr) {
            bstActivePath.push(curr.val);
            if (targetVal === curr.val) {
                bstFoundTarget = curr.val;
                break;
            } else if (targetVal < curr.val) {
                curr = curr.left;
            } else {
                curr = curr.right;
            }
        }

        bstTraversalPills = getBstInOrder(buildBstFromKeys(bstKeys));
        bstTraversalName = 'In-Order (Сортована послідовність L-N-R)';
        initBstView(container);
    }

    function executeInsert(val) {
        if (bstKeys.includes(val)) {
            executeSearch(val);
            return;
        }

        bstSearchTarget = val;
        bstActivePath = [];

        let curr = root;
        while (curr) {
            bstActivePath.push(curr.val);
            if (val < curr.val) {
                if (!curr.left) break;
                curr = curr.left;
            } else {
                if (!curr.right) break;
                curr = curr.right;
            }
        }

        bstKeys.push(val);
        bstActivePath.push(val);
        bstFoundTarget = val;
        bstTraversalPills = getBstInOrder(buildBstFromKeys(bstKeys));
        bstTraversalName = 'In-Order (Сортована послідовність L-N-R)';
        initBstView(container);
    }

    container.querySelectorAll('.bst-node-group').forEach(g => {
        g.onclick = () => {
            const val = parseInt(g.getAttribute('data-val'), 10);
            executeSearch(val);
        };
    });
}

