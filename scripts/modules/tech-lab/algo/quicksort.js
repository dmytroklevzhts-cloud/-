/**
 * Tech Lab · Алгоритм 1: QuickSort
 */

// ========================================================================
// 1. QUICKSORT (ШВИДКЕ СОРТУВАННЯ МАСИВІВ)
// ========================================================================
let sortArray = [45, 18, 85, 32, 70, 92, 14, 55, 63, 27, 76, 40, 89, 21, 68, 50];
let isSorting = false;
let sortCompCount = 0;
let sortSwapCount = 0;
let sortStatusText = 'Очікує запуску';

export function initQuickSortView(container) {
    const actionsEl = document.getElementById('algo-sidebar-actions');
    if (actionsEl) {
        actionsEl.innerHTML = `
                <span class="lab-sidebar-title">⚙️ КЕРУВАННЯ </span>
                <div class="lab-action-vgroup">
                    <button class="btn-lab-action" id="btn-start-sort">
                        ▶ Запустити сортування
                    </button>
                    <button class="btn-lab-action" id="btn-shuffle-sort">
                        🔀 Перемішати масив
                    </button>
                    <button class="btn-lab-action btn-lab-modal-trigger btn-lab-modal-prominent" id="btn-open-algo-modal">
                        📖 Теорія та аналізатор O(n log n)
                    </button>
                </div>
            `;

        actionsEl.querySelector('#btn-start-sort')?.addEventListener('click', () => runSort(container));
        actionsEl.querySelector('#btn-shuffle-sort')?.addEventListener('click', () => {
            if (isSorting) return;
            sortArray = sortArray.sort(() => Math.random() - 0.5);
            sortCompCount = 0;
            sortSwapCount = 0;
            sortStatusText = 'Очікує запуску (перемішано)';
            initQuickSortView(container);
        });
    }

    container.innerHTML = `
            <div class="algo-split-container">
                <!-- Ліва панель: інтерактивна симуляція сортування -->
                <div class="algo-canvas-panel">

                    <div class="algo-canvas-box" style="flex: 1; width: 100%;">
                        <div class="sorting-bars-container" id="sorting-bars-container">
                            ${sortArray.map((val, idx) => `
                                <div class="sorting-bar-col" data-idx="${idx}">
                                    <span class="sorting-bar-val">${val}</span>
                                    <div class="sorting-bar" style="height: ${val * 2.3}px;"></div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                </div>

                <!-- Права панель: інженерний інспектор QuickSort -->
                <div class="algo-side-inspector">
                    <div class="algo-inspector-head">
                        <span class="algo-inspector-title">📊 АНАЛІЗАТОР QUICKSORT</span>
                        <span class="algo-inspector-badge">Divide & Conquer</span>
                    </div>

                    <!-- Результат сортування -->
                    <div class="algo-result-card">
                        <div class="algo-result-label">Поточний стан масиву:</div>
                        <div class="algo-result-val" id="sort-result-status">${sortStatusText}</div>
                        <div class="algo-result-sub">Швидкість: <strong>O(n log n)</strong> | Стек: <strong>O(log n)</strong> | Елементів: <strong>16</strong></div>
                    </div>

                    <div class="db-sidebar-stat-card" style="margin-top: 4px;">
                        <span class="db-stat-icon">📊</span>
                        <div class="db-stat-info">
                            <strong>${sortArray.length} елементів масиву</strong>
                            <span>Порівнянь: <b id="sort-comps-val">${sortCompCount}</b> · Обмінів: <b id="sort-swaps-val">${sortSwapCount}</b></span>
                        </div>
                    </div>

                    <!-- Характеристики алгоритму -->
                    <div class="algo-guide-box">
                        <div class="algo-guide-title">⚡ Теоретичні метрики складності</div>
                        <div class="algo-guide-text">
                            • Найкращий час: <code>Ω(n log n)</code><br>
                            • Середній час: <code>Θ(n log n)</code><br>
                            • Найгірший час: <code>O(n²)</code> (вироджений випадок)<br>
                            • Просторова складність: <code>O(log n)</code> додаткової пам'яті під стек.
                        </div>
                    </div>
                    
                    <!-- Розвантажені інформаційні картки на вільних полях знизу полотна -->

                    <div class="ai-margin-card">
                        <div class="ai-margin-card__header">
                            <span class="ai-margin-card__icon">📖</span>
                            <span class="ai-margin-card__title">Принцип роботи та кольори полотна</span>
                        </div>
                        <div class="ai-margin-card__body">
                            <strong>QuickSort (Швидке сортування)</strong> працює за принципом <em>«Розділяй і володарюй»</em>: обирає опорний елемент (<strong>Pivot</strong>), ділить масив на дві половини (менші та більші) і рекурсивно їх впорядковує.
                        </div>
                    </div>


                    <div class="ai-inspector-quick-card">
                        <div class="ai-inspector-quick-title">💡 Живе сортування</div>
                        <div class="ai-inspector-quick-desc">
                            Натисніть «▶ Запустити сортування» в лівій колонці для спостереження покрокового розбиття масиву на піддіапазони наживо.
                        </div>
                    </div>
                </div>
            </div>
        `;
}

function runSort(container) {
    if (isSorting) return;
    isSorting = true;
    sortCompCount = 0;
    sortSwapCount = 0;

    const btn = document.getElementById('btn-start-sort');
    const statusEl = container.querySelector('#sort-result-status');
    const compsEl = document.getElementById('sort-comps-val');
    const swapsEl = document.getElementById('sort-swaps-val');

    if (btn) {
        btn.disabled = true;
        btn.textContent = '● Сортування...';
    }
    if (statusEl) statusEl.textContent = '● Процес порівняння та розбиття...';

    const cols = container.querySelectorAll('.sorting-bar-col');
    let arr = [...sortArray];
    let i = 0, j = 0;

    function step() {
        if (i < arr.length) {
            if (j < arr.length - i - 1) {
                cols.forEach(c => c.querySelector('.sorting-bar')?.classList.remove('is-comparing', 'is-swapping'));
                const bar1 = cols[j]?.querySelector('.sorting-bar');
                const bar2 = cols[j + 1]?.querySelector('.sorting-bar');
                bar1?.classList.add('is-comparing');
                bar2?.classList.add('is-comparing');
                sortCompCount++;
                if (compsEl) compsEl.textContent = sortCompCount;

                if (arr[j] > arr[j + 1]) {
                    bar1?.classList.add('is-swapping');
                    bar2?.classList.add('is-swapping');
                    let temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    sortSwapCount++;
                    if (swapsEl) swapsEl.textContent = sortSwapCount;

                    cols[j].querySelector('.sorting-bar-val').textContent = arr[j];
                    bar1.style.height = `${arr[j] * 2.3}px`;
                    cols[j + 1].querySelector('.sorting-bar-val').textContent = arr[j + 1];
                    bar2.style.height = `${arr[j + 1] * 2.3}px`;
                }
                j++;
                setTimeout(step, 45);
            } else {
                cols[arr.length - i - 1]?.querySelector('.sorting-bar')?.classList.add('is-sorted');
                j = 0;
                i++;
                setTimeout(step, 30);
            }
        } else {
            cols.forEach(c => c.querySelector('.sorting-bar').className = 'sorting-bar is-sorted');
            isSorting = false;
            sortStatusText = `✔ Масив відсортовано!`;
            if (statusEl) statusEl.textContent = sortStatusText;
            if (btn) {
                btn.disabled = false;
                btn.textContent = '✔ Відсортовано!';
            }
        }
    }
    step();
}

