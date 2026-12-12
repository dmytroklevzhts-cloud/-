/**
 * Секція 04: Інтерактивна лабораторія технологій (Tech Lab)
 * Тонкий оркестратор вкладок (Алгоритми / Бази даних / Штучний інтелект) + адаптивна модалка.
 * Кожна лабораторія підвантажується динамічно через ES Module import() лише при відкритті.
 */

import { createModalController } from '../core/modal.js';
import { onFirstVisible } from '../core/viewport.js';

let currentLab = 'algo'; // 'algo' | 'db' | 'ai'
let labRenderToken = 0;
let modalController = null;

// Кешовані посилання на вже завантажені підмодулі
let algoModule = null;
let dbModule = null;
let dbDataModule = null;
let aiModule = null;

function openLabModal(title, icon, contentHtml) {
    const modalEl = document.getElementById('tech-lab-modal');
    if (!modalEl || !modalController) return;

    const titleEl = document.getElementById('tech-lab-modal-title');
    const iconEl = document.getElementById('tech-lab-modal-icon');
    const bodyEl = document.getElementById('tech-lab-modal-body');

    if (titleEl) titleEl.textContent = title;
    if (iconEl) iconEl.textContent = icon || '📖';
    if (bodyEl) bodyEl.innerHTML = contentHtml;

    document.body.classList.add('tech-lab-modal-locked');
    modalController.open();
}

async function openLabModalForCurrentState() {
    let title = 'Аналізатор та теорія';
    let icon = '📖';
    let contentHtml = '';

    if (currentLab === 'algo') {
        const inspector = document.querySelector('.algo-side-inspector');
        const submode = algoModule?.getAlgoSubmode?.() || 'quicksort';
        const titles = {
            quicksort: 'Аналізатор QuickSort & Складність O(n log n)',
            dijkstra: 'Аналізатор графа Дейкстри & Найкоротший шлях',
            bst: 'Аналізатор бінарного дерева пошуку (BST)',
            maze: 'Аналізатор евристичного пошуку A*'
        };
        title = titles[submode] || 'Аналізатор алгоритму';
        icon = '📊';

        if (inspector) contentHtml += inspector.innerHTML;

        const marginCard = document.querySelector('#algo-workspace-content .tech-lab-margin-info');
        if (marginCard) {
            contentHtml += `<div class="tech-lab-modal-margin-wrap">
                <span class="tech-lab-modal-section-title">📖 Теоретичні основи та практичне застосування</span>
                ${marginCard.innerHTML}
            </div>`;
        }
    } else if (currentLab === 'ai') {
        const inspector = document.querySelector('.ai-side-inspector');
        const aiSubmode = aiModule?.getAiSubmode?.() || 'kmeans';
        title = aiSubmode === 'kmeans'
            ? 'Аналізатор K-Means: Евклідові відстані & Теорія'
            : 'Аналізатор Поліноміальної регресії: R², MSE & Теорія';
        icon = '🧠';

        if (inspector) contentHtml += inspector.innerHTML;

        const marginCard = document.querySelector('#ai-workspace-content .tech-lab-margin-info');
        if (marginCard) {
            contentHtml += `<div class="tech-lab-modal-margin-wrap">
                <span class="tech-lab-modal-section-title">📖 Теоретичні основи та практичне застосування</span>
                ${marginCard.innerHTML}
            </div>`;
        }
    } else if (currentLab === 'db') {
        if (!dbDataModule) {
            dbDataModule = await import('../data/tech-lab-db.js');
        }
        const tables = dbDataModule.DB_10_TABLES;
        const lockedId = dbModule?.getLockedTableId?.() || 'students';
        const inspector = document.querySelector('#db-info-panel');
        const activeTable = tables.find((t) => t.id === lockedId);

        title = activeTable
            ? `${activeTable.icon} Таблиця ${activeTable.name}: Структура та зв'язки`
            : 'Інспектор структури реляційної БД';
        icon = '🗄️';

        contentHtml += `
            <div class="modal-db-table-pills">
                <span class="modal-pills-label">Оберіть таблицю для перегляду структури:</span>
                <div class="modal-pills-row">
                    ${tables.map((t) => `
                        <button class="modal-db-pill ${lockedId === t.id ? 'is-active' : ''}" data-table-id="${t.id}">
                            ${t.icon} ${t.name}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        if (inspector) {
            contentHtml += inspector.innerHTML;
        }
    }

    if (contentHtml) {
        openLabModal(title, icon, contentHtml);
    }
}

async function renderLab(lab) {
    const stage = document.getElementById('tech-lab-stage');
    if (!stage) return;

    const myToken = ++labRenderToken;
    aiModule?.cleanupAiLab?.();

    if (lab === 'algo') {
        if (!algoModule) algoModule = await import('./tech-lab/algo/index.js');
        if (myToken !== labRenderToken) return;
        algoModule.renderAlgoLab(stage);
    } else if (lab === 'db') {
        if (!dbModule) dbModule = await import('./tech-lab/db/er-lab.js');
        if (myToken !== labRenderToken) return;
        dbModule.renderDbLab(stage);
    } else if (lab === 'ai') {
        if (!aiModule) aiModule = await import('./tech-lab/ai/index.js');
        if (myToken !== labRenderToken) return;
        aiModule.renderAiLab(stage);
    }
}

function switchLab(lab) {
    currentLab = lab;
    document.querySelectorAll('.tech-lab-tab').forEach((t) => {
        const isActive = t.getAttribute('data-lab') === lab;
        t.classList.toggle('tech-lab-tab--active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    renderLab(lab);
}

export function initTechLab() {
    const section4 = document.getElementById('section-4');
    if (!section4) return;

    const modalEl = document.getElementById('tech-lab-modal');
    modalController = createModalController(modalEl, {
        backdropSelector: '#tech-lab-modal-backdrop',
        closeSelector: '#tech-lab-modal-close',
        onClose: () => document.body.classList.remove('tech-lab-modal-locked')
    });

    section4.querySelectorAll('.tech-lab-tab').forEach((tab) => {
        tab.addEventListener('click', function () {
            const lab = this.getAttribute('data-lab');
            if (lab && lab !== currentLab) {
                switchLab(lab);
            }
        });
    });

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.btn-lab-modal-trigger, .btn-lab-modal-prominent');
        if (trigger) {
            e.preventDefault();
            openLabModalForCurrentState();
            return;
        }

        const modalPill = e.target.closest('.modal-db-pill');
        if (modalPill) {
            e.preventDefault();
            const tableId = modalPill.getAttribute('data-table-id');
            if (tableId && dbModule) {
                const stage = document.getElementById('tech-lab-stage');
                dbModule.selectDbTable(tableId, stage);
                openLabModalForCurrentState();
            }
            return;
        }

        const quickPill = e.target.closest('.db-quick-pill');
        if (quickPill) {
            e.preventDefault();
            const tableId = quickPill.getAttribute('data-table-id');
            if (tableId && dbModule) {
                const stage = document.getElementById('tech-lab-stage');
                dbModule.selectDbTable(tableId, stage);
                if (window.innerWidth <= 1199) {
                    openLabModalForCurrentState();
                }
            }
        }
    });

    // Лінивий старт першої лабораторії при наближенні до Секції 04 (або одразу за хешем)
    let started = false;
    const startLab = () => {
        if (started) return;
        started = true;
        renderLab(currentLab);
    };

    onFirstVisible(section4, startLab, { rootMargin: '500px 0px', threshold: 0.01 });
    if (window.location.hash === '#section-4') startLab();
    document.querySelector(".site-header__pill[data-section='section-4']")?.addEventListener('click', startLab, { once: true });
}
