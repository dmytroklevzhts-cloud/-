/**
 * Tech Lab · Оболонка Лабораторії 01 (Алгоритми)
 * Ліниво завантажує активний алгоритм (QuickSort, Dijkstra, BST, A* Maze) за вимогою.
 */

let algoSubmode = 'quicksort'; // 'quicksort' | 'dijkstra' | 'bst' | 'maze'
let renderToken = 0;

const ALGO_LOADERS = {
    quicksort: () => import('./quicksort.js').then((m) => m.initQuickSortView),
    dijkstra: () => import('./dijkstra.js').then((m) => m.initDijkstraView),
    bst: () => import('./bst.js').then((m) => m.initBstView),
    maze: () => import('./astar-maze.js').then((m) => m.initMazeView)
};

export function getAlgoSubmode() {
    return algoSubmode;
}

export function renderAlgoLab(stage) {
    stage.innerHTML = `
        <div class="tech-lab-layout">
            <aside class="lab-sidebar-tools">
                <div class="lab-sidebar-section">
                    <div class="lab-sidebar-nav">
                        <button class="lab-tool-btn ${algoSubmode === 'quicksort' ? 'lab-tool-btn--active' : ''}" data-algo="quicksort">
                            <span class="lab-tool-btn__icon">📊</span>
                            <div class="lab-tool-btn__body">
                                <span class="lab-tool-btn__title">QuickSort</span>
                                <span class="lab-tool-btn__desc">Швидке сортування</span>
                            </div>
                        </button>
                        <button class="lab-tool-btn ${algoSubmode === 'dijkstra' ? 'lab-tool-btn--active' : ''}" data-algo="dijkstra">
                            <span class="lab-tool-btn__icon">🕸️</span>
                            <div class="lab-tool-btn__body">
                                <span class="lab-tool-btn__title">
                                    <span class="title-full">Граф Дейкстри</span>
                                    <span class="title-short">Дейкстра</span>
                                </span>
                                <span class="lab-tool-btn__desc">Найкоротший шлях</span>
                            </div>
                        </button>
                        <button class="lab-tool-btn ${algoSubmode === 'bst' ? 'lab-tool-btn--active' : ''}" data-algo="bst">
                            <span class="lab-tool-btn__icon">🌳</span>
                            <div class="lab-tool-btn__body">
                                <span class="lab-tool-btn__title">
                                    <span class="title-full">Дерево пошуку (BST)</span>
                                    <span class="title-short">Дерево BST</span>
                                </span>
                                <span class="lab-tool-btn__desc">Ієрархічні індекси</span>
                            </div>
                        </button>
                        <button class="lab-tool-btn ${algoSubmode === 'maze' ? 'lab-tool-btn--active' : ''}" data-algo="maze">
                            <span class="lab-tool-btn__icon">🧭</span>
                            <div class="lab-tool-btn__body">
                                <span class="lab-tool-btn__title">Лабіринт A*</span>
                                <span class="lab-tool-btn__desc">Евристичний пошук</span>
                            </div>
                        </button>
                    </div>
                </div>

                <div class="lab-sidebar-section" id="algo-sidebar-actions"></div>
            </aside>

            <div class="lab-content-stage" id="algo-workspace-content"></div>
        </div>
    `;

    stage.querySelectorAll('.lab-tool-btn[data-algo]').forEach((btn) => {
        btn.addEventListener('click', function () {
            const next = this.getAttribute('data-algo');
            if (next && next !== algoSubmode) {
                algoSubmode = next;
                renderAlgoLab(stage);
            }
        });
    });

    renderAlgoSubmode();
}

async function renderAlgoSubmode() {
    const container = document.getElementById('algo-workspace-content');
    const loader = ALGO_LOADERS[algoSubmode];
    if (!container || !loader) return;

    const myToken = ++renderToken;
    const initView = await loader();
    if (myToken !== renderToken) return;

    const currentContainer = document.getElementById('algo-workspace-content');
    if (currentContainer) {
        initView(currentContainer);
    }
}
