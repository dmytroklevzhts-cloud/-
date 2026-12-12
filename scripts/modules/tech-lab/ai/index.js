/**
 * Tech Lab · Оболонка Лабораторії 03 (Штучний інтелект)
 * Ліниво завантажує K-Means або Поліноміальну регресію.
 */

let aiSubmode = 'kmeans'; // 'kmeans' | 'regression'
let renderToken = 0;
let activeCleanup = null;

export function getAiSubmode() {
    return aiSubmode;
}

export function cleanupAiLab() {
    if (typeof activeCleanup === 'function') {
        activeCleanup();
        activeCleanup = null;
    }
}

export function renderAiLab(stage) {
    cleanupAiLab();

    stage.innerHTML = `
        <div class="tech-lab-layout">
            <div class="lab-sidebar-tools">
                <div class="lab-sidebar-section">
                    <div class="lab-sidebar-nav">
                        <button class="lab-tool-btn ${aiSubmode === 'kmeans' ? 'lab-tool-btn--active' : ''}" data-aimode="kmeans">
                            <span class="lab-tool-btn__icon">🧠</span>
                            <div class="lab-tool-btn__body">
                                <span class="lab-tool-btn__title">
                                    <span class="title-full">K-Means Кластеризація</span>
                                    <span class="title-short">K-Means</span>
                                </span>
                            </div>
                        </button>
                        <button class="lab-tool-btn ${aiSubmode === 'regression' ? 'lab-tool-btn--active' : ''}" data-aimode="regression">
                            <span class="lab-tool-btn__icon">📈</span>
                            <div class="lab-tool-btn__body">
                                <span class="lab-tool-btn__title">
                                    <span class="title-full">Поліноміальна регресія</span>
                                    <span class="title-short">Регресія</span>
                                </span>
                            </div>
                        </button>
                    </div>
                </div>

                <div class="lab-sidebar-section" id="ai-sidebar-actions" style="margin-top: 4px;"></div>
            </div>

            <div class="lab-content-stage" id="ai-workspace-content" style="flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; overflow: hidden; padding: 6px 10px;"></div>
        </div>
    `;

    stage.querySelectorAll('.lab-tool-btn[data-aimode]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const mode = btn.getAttribute('data-aimode');
            if (mode && mode !== aiSubmode) {
                aiSubmode = mode;
                renderAiLab(stage);
            }
        });
    });

    renderAiSubmodeContent(stage);
}

async function renderAiSubmodeContent(stage) {
    const container = stage ? stage.querySelector('#ai-workspace-content') : document.getElementById('ai-workspace-content');
    if (!container) return;

    const myToken = ++renderToken;

    if (aiSubmode === 'kmeans') {
        const mod = await import('./kmeans.js');
        if (myToken !== renderToken) return;
        activeCleanup = mod.stopKMeansScan;
        const freshContainer = document.getElementById('ai-workspace-content');
        if (freshContainer) mod.renderKMeansAdvanced(freshContainer);
    } else {
        const mod = await import('./regression.js');
        if (myToken !== renderToken) return;
        activeCleanup = mod.stopRegressionTraining;
        const freshContainer = document.getElementById('ai-workspace-content');
        if (freshContainer) mod.renderRegressionAdvanced(freshContainer);
    }
}
