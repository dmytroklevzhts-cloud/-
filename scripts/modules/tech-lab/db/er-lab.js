/**
 * Tech Lab · Лабораторія 02: Інтерактивна ER-схема бази даних
 */

import { DB_10_TABLES, DB_RELATIONS } from '../../../data/tech-lab-db.js';

let hoveredTableId = null;
let lockedTableId = null;
let dbCategoryFilter = 'all'; // 'all' | 'catalogs' | 'academic' | 'process'

export function renderDbLab(stage) {
    stage.innerHTML = `
            <div class="tech-lab-layout">


                <!-- Основна ER-сцена -->
                <div class="lab-content-stage" style="flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; overflow: hidden; padding: 6px 10px;">
                    <div class="db-er-stage" style="height: 100%; border-radius: 12px; display: flex; flex-direction: column;">


                        <!-- Панель інспектора ER-схеми для адаптивних екранів -->
                        <div class="db-er-top-toolbar">
                            <span class="db-er-hint">↔ Гортайте схему: 10 реляційних таблиць та зв'язки</span>
                            <button class="btn-lab-action btn-lab-modal-trigger db-modal-info-btn">🗄️ Інспектор 10 таблиць</button>
                        </div>

                        <!-- Повноформатне полотно ER-схеми в масштабованому SVG просторі -->
                        <div class="db-er-canvas-container" id="db-er-canvas" style="flex: 1;">
                            <svg class="db-er-svg-canvas" id="db-er-svg-canvas" viewBox="0 0 1600 485" preserveAspectRatio="xMidYMid meet">
                                <defs>
                                    <filter id="er-glow" x="-20%" y="-20%" width="140%" height="140%">
                                        <feGaussianBlur stdDeviation="3.5" result="blur" />
                                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                    </filter>
                                </defs>

                                <!-- Шар зв'язків між таблицями -->
                                <g id="db-svg-links-layer"></g>

                                <!-- Шар таблиць (foreignObject всередині SVG = ідеальне співпадіння координат) -->
                                <g id="db-svg-tables-layer">
                                    ${DB_10_TABLES.map(t => `
                                        <foreignObject x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" class="db-fo-table" data-table-id="${t.id}">
                                            <div class="db-table-card" data-table-id="${t.id}">
                                                <div class="db-card-header">
                                                    <div class="db-card-title-wrap">
                                                        <span class="db-card-icon">${t.icon}</span>
                                                        <span class="db-card-name">${t.name}</span>
                                                    </div>
                                                    <span class="db-card-badge">${t.tier}</span>
                                                </div>
                                                <div class="db-card-cols">
                                                    ${t.cols.map(c => `
                                                        <div class="db-col-row ${c.isPk ? 'db-col-pk' : c.isFk ? 'db-col-fk' : ''}">
                                                            <span class="db-col-left">
                                                                <span class="db-col-icon">${c.isPk ? '🔑' : c.isFk ? '🔗' : '▫️'}</span>
                                                                <span class="db-col-name">${c.name}</span>
                                                            </span>
                                                            <span class="db-col-type">${c.type}</span>
                                                        </div>
                                                    `).join('')}
                                                </div>
                                            </div>
                                        </foreignObject>
                                    `).join('')}

                                    <!-- Інформаційне вікно опису структури та ролі таблиці (Колонка 4, знизу) -->
                                    <foreignObject x="1195" y="206" width="380" height="270" class="db-fo-inspector">
                                        <div class="db-info-panel-card" id="db-info-panel">
                                            <!-- Рендериться динамічно -->
                                        </div>
                                    </foreignObject>
                                </g>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        `;

    setupDbEventListeners(stage);
    updateDbFocus(stage);
    drawDbLinks(stage);
}

function setupDbEventListeners(stage) {
    stage.querySelectorAll('.lab-tool-btn[data-dbcat]').forEach(btn => {
        btn.addEventListener('click', () => {
            dbCategoryFilter = btn.getAttribute('data-dbcat');
            hoveredTableId = null;
            lockedTableId = null;
            stage.querySelectorAll('.lab-tool-btn[data-dbcat]').forEach(b => {
                b.classList.toggle('lab-tool-btn--active', b.getAttribute('data-dbcat') === dbCategoryFilter);
            });
            updateDbFocus(stage);
        });
    });

    const resetBtn = stage.querySelector('#btn-er-reset-focus');
    if (resetBtn) {
        resetBtn.onclick = () => {
            hoveredTableId = null;
            lockedTableId = null;
            dbCategoryFilter = 'all';
            stage.querySelectorAll('.lab-tool-btn[data-dbcat]').forEach(b => {
                b.classList.toggle('lab-tool-btn--active', b.getAttribute('data-dbcat') === 'all');
            });
            updateDbFocus(stage);
        };
    }

    const cards = stage.querySelectorAll('.db-table-card');
    cards.forEach(card => {
        const tableId = card.getAttribute('data-table-id');

        card.addEventListener('mouseenter', () => {
            if (!lockedTableId) {
                hoveredTableId = tableId;
                updateDbFocus(stage);
            }
        });

        card.addEventListener('mouseleave', () => {
            if (!lockedTableId) {
                hoveredTableId = null;
                updateDbFocus(stage);
            }
        });

        card.addEventListener('click', (e) => {
            e.stopPropagation();
            if (lockedTableId === tableId) {
                lockedTableId = null;
                hoveredTableId = null;
            } else {
                lockedTableId = tableId;
                hoveredTableId = tableId;
            }
            updateDbFocus(stage);

            if (window.innerWidth <= 1199 && lockedTableId) {
                setTimeout(() => {
                    const infoPanel = stage.querySelector('#db-info-panel');
                    const table = DB_10_TABLES.find(x => x.id === tableId);
                    if (infoPanel && table) {
                        openLabModal(`${table.icon} Таблиця: ${table.name} (${table.label})`, table.icon, infoPanel.innerHTML);
                    }
                }, 40);
            }
        });
    });

    const stageBg = stage.querySelector('.db-er-canvas-container');
    if (stageBg) {
        stageBg.addEventListener('click', () => {
            lockedTableId = null;
            hoveredTableId = null;
            updateDbFocus(stage);
        });
    }
}

function updateDbFocus(stage) {
    const activeTableId = lockedTableId || hoveredTableId;
    const cards = stage.querySelectorAll('.db-table-card');
    const badge = stage.querySelector('#er-active-summary');
    const infoPanel = stage.querySelector('#db-info-panel');

    if (!activeTableId) {
        if (dbCategoryFilter === 'all') {
            cards.forEach(c => {
                c.classList.remove('is-active', 'is-related', 'is-dimmed');
                const b = c.querySelector('.db-card-badge');
                const t = DB_10_TABLES.find(x => x.id === c.getAttribute('data-table-id'));
                if (b && t) b.textContent = t.tier;
            });
            if (badge) badge.innerHTML = `Всі зв’язки: <strong>12 активних зовнішніх ключів (FK)</strong>`;

            if (infoPanel) {
                infoPanel.innerHTML = `
                        <div class="db-info-head">
                            <span class="db-info-title">🗄️ Опис структури таблиць БД</span>
                        </div>
                        <div class="db-info-body">
                            <div class="db-info-desc">
                                Наведіть курсор або клікніть на будь-яку з 10 таблиць, щоб дослідити:
                            </div>
                            <ul class="db-info-list">
                                <li>🎯 <strong>Призначення:</strong> яку бізнес-роль таблиця виконує в системі коледжу;</li>
                                <li>💾 <strong>Збережені дані:</strong> які саме атрибути, поля та типи в ній фіксуються;</li>
                                <li>🔗 <strong>Реляційні зв’язки:</strong> зовнішні ключі (FK), батьківські та дочірні таблиці.</li>
                            </ul>
                            <div class="db-info-highlight">
                                💡 Архітектура: <strong>10 реляційних таблиць</strong> та <strong>12 зв'язків</strong>
                            </div>
                        </div>
                    `;
            }

            drawDbLinks(stage);
            return;
        } else {
            // Фільтр за категорією
            const matchingTables = DB_10_TABLES.filter(t => t.category === dbCategoryFilter);
            const matchingIds = new Set(matchingTables.map(t => t.id));
            const activeRelIds = [];

            DB_RELATIONS.forEach(rel => {
                if (matchingIds.has(rel.from) && matchingIds.has(rel.to)) {
                    activeRelIds.push(rel.id);
                }
            });

            cards.forEach(c => {
                const tid = c.getAttribute('data-table-id');
                c.classList.remove('is-active', 'is-related', 'is-dimmed');
                const b = c.querySelector('.db-card-badge');
                const t = DB_10_TABLES.find(x => x.id === tid);

                if (matchingIds.has(tid)) {
                    if (b && t) b.textContent = t.tier;
                } else {
                    c.classList.add('is-dimmed');
                    if (b && t) b.textContent = t.tier;
                }
            });

            const catTitles = {
                catalogs: 'Довідники & База (3 таблиці)',
                academic: 'Академічна структура (3 таблиці)',
                process: 'Навчальний процес & Сесія (4 таблиці)'
            };

            if (badge) {
                badge.innerHTML = `Фільтр: <strong>${catTitles[dbCategoryFilter] || dbCategoryFilter}</strong>`;
            }

            if (infoPanel) {
                infoPanel.innerHTML = `
                        <div class="db-info-head">
                            <span class="db-info-title">📁 ${catTitles[dbCategoryFilter]}</span>
                            <span class="db-info-badge">Фільтр</span>
                        </div>
                        <div class="db-info-body">
                            <div class="db-info-desc">
                                У цій категорії виділено таблиці схеми:
                            </div>
                            <ul class="db-info-list">
                                ${matchingTables.map(t => `<li><strong>${t.icon} ${t.name}:</strong> ${t.label} (${t.cols.length} полів)</li>`).join('')}
                            </ul>
                            <div class="db-info-highlight">
                                💡 Клікніть по будь-якій таблиці, щоб побачити її зв'язки.
                            </div>
                        </div>
                    `;
            }

            drawDbLinks(stage, activeRelIds.length > 0 ? activeRelIds : null);
            return;
        }
    }

    const relatedIds = new Set();
    const activeRelIds = [];

    DB_RELATIONS.forEach(rel => {
        if (rel.from === activeTableId) {
            relatedIds.add(rel.to);
            activeRelIds.push(rel.id);
        } else if (rel.to === activeTableId) {
            relatedIds.add(rel.from);
            activeRelIds.push(rel.id);
        }
    });

    cards.forEach(c => {
        const tid = c.getAttribute('data-table-id');
        c.classList.remove('is-active', 'is-related', 'is-dimmed');
        const b = c.querySelector('.db-card-badge');
        const t = DB_10_TABLES.find(x => x.id === tid);

        if (tid === activeTableId) {
            c.classList.add('is-active');
            if (b) b.textContent = lockedTableId === tid ? '● ЗАКРІПЛЕНО' : '● ФОКУС';
        } else if (relatedIds.has(tid)) {
            c.classList.add('is-related');
            if (b) b.textContent = '● ЗВ’ЯЗОК';
        } else {
            c.classList.add('is-dimmed');
            if (b && t) b.textContent = t.tier;
        }
    });

    const activeTable = DB_10_TABLES.find(t => t.id === activeTableId);
    if (badge && activeTable) {
        badge.innerHTML = `Фокус: <strong>${activeTable.name} (${activeRelIds.length} зв’язків)</strong>`;
    }

    if (infoPanel && activeTable) {
        const isLocked = lockedTableId === activeTableId;
        const relBadges = Array.from(relatedIds).map(id => {
            const rt = DB_10_TABLES.find(x => x.id === id);
            return `<span class="db-info-rel-pill">${rt ? rt.icon : '🔗'} ${id}</span>`;
        }).join('');

        infoPanel.innerHTML = `
                <div class="db-info-head">
                    <span class="db-info-title">${activeTable.icon} <code>${activeTable.name}</code> (${activeTable.label})</span>
                    <span class="db-info-badge">${isLocked ? '📌' : activeTable.tier}</span>
                </div>
                <div class="db-info-body">
                    <div class="db-info-section">
                        <span class="db-info-section-title">🎯 Призначення:</span>
                        <div class="db-info-text">${activeTable.desc}</div>
                    </div>
                    <div class="db-info-section">
                        <span class="db-info-section-title">💾 Які дані зберігає:</span>
                        <div class="db-info-text">${activeTable.dataDesc}</div>
                    </div>
                    <div class="db-info-section">
                        <span class="db-info-section-title">🔗 Реляційні зв’язки (${relatedIds.size}):</span>
                        <div class="db-info-text" style="margin-bottom: 2px;">${activeTable.relDesc}</div>
                    </div>
                </div>
            `;
    }

    drawDbLinks(stage, activeRelIds);
}

function drawDbLinks(stage, activeRelIds = null) {
    const linksGroup = stage.querySelector('#db-svg-links-layer');
    if (!linksGroup) return;

    const tableMap = {};
    DB_10_TABLES.forEach(t => { tableMap[t.id] = t; });

    const linkElements = DB_RELATIONS.map(rel => {
        const t1 = tableMap[rel.from];
        const t2 = tableMap[rel.to];
        if (!t1 || !t2) return '';

        const isActive = activeRelIds ? activeRelIds.includes(rel.id) : false;
        const isDim = activeRelIds && !isActive;

        // Точні координати виходу (порт справа t1) та входу (порт зліва t2)
        let x1, y1, x2, y2, d;

        if (rel.id === 'r_spec_groups') {
            // specialties -> academic_groups (пряма горизонтальна)
            x1 = t1.x + t1.w; y1 = t1.y + 70;
            x2 = t2.x; y2 = t2.y + 70;
            d = `M ${x1} ${y1} L ${x2} ${y2}`;
        } else if (rel.id === 'r_groups_stud') {
            // academic_groups -> students (пряма горизонтальна)
            x1 = t1.x + t1.w; y1 = t1.y + 70;
            x2 = t2.x; y2 = t2.y + 70;
            d = `M ${x1} ${y1} L ${x2} ${y2}`;
        } else if (rel.id === 'r_dept_teach') {
            // departments -> teachers (пряма горизонтальна)
            x1 = t1.x + t1.w; y1 = t1.y + 65;
            x2 = t2.x; y2 = t2.y + 65;
            d = `M ${x1} ${y1} L ${x2} ${y2}`;
        } else if (rel.id === 'r_disc_sched') {
            // disciplines -> schedules (пряма горизонтальна)
            x1 = t1.x + t1.w; y1 = t1.y + 70;
            x2 = t2.x; y2 = t2.y + 75;
            d = `M ${x1} ${y1} L ${x2} ${y2}`;
        } else if (rel.id === 'r_stud_grades') {
            // students -> exam_grades (плавна крива вниз-вправо)
            x1 = t1.x + t1.w; y1 = t1.y + 70;
            x2 = t2.x; y2 = t2.y + 70;
            const dx = (x2 - x1) * 0.45;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        } else if (rel.id === 'r_sched_grades') {
            // schedules -> exam_grades (плавна крива вгору-вправо)
            x1 = t1.x + t1.w; y1 = t1.y + 65;
            x2 = t2.x; y2 = t2.y + 125;
            const dx = (x2 - x1) * 0.45;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        } else if (rel.id === 'r_teach_sched') {
            // teachers -> schedules (плавна крива вниз-вправо)
            x1 = t1.x + t1.w; y1 = t1.y + 70;
            x2 = t2.x; y2 = t2.y + 45;
            const dx = (x2 - x1) * 0.45;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        } else if (rel.id === 'r_disc_curr') {
            // disciplines -> curriculum (плавна крива вгору-вправо)
            x1 = t1.x + t1.w; y1 = t1.y + 45;
            x2 = t2.x; y2 = t2.y + 90;
            const dx = (x2 - x1) * 0.45;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        } else if (rel.id === 'r_spec_curr') {
            // specialties -> curriculum (плавна дуга через простір між колонками)
            x1 = t1.x + t1.w; y1 = t1.y + 45;
            x2 = t2.x; y2 = t2.y + 50;
            const dx = (x2 - x1) * 0.35;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1 - 10}, ${x2 - dx} ${y2 - 10}, ${x2} ${y2}`;
        } else if (rel.id === 'r_groups_sched') {
            // academic_groups -> schedules (дуга через міжряддя)
            x1 = t1.x + t1.w; y1 = t1.y + 95;
            x2 = t2.x; y2 = t2.y + 30;
            const dx = (x2 - x1) * 0.35;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1 + 35}, ${x2 - dx} ${y2 - 35}, ${x2} ${y2}`;
        } else if (rel.id === 'r_rooms_sched') {
            // classrooms -> schedules (дуга вздовж нижнього каналу)
            x1 = t1.x + t1.w; y1 = t1.y + 70;
            x2 = t2.x; y2 = t2.y + 115;
            const dx = (x2 - x1) * 0.35;
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1 + 30}, ${x2 - dx} ${y2 + 30}, ${x2} ${y2}`;
        } else if (rel.id === 'r_teach_dept') {
            // teachers -> departments (двосторонній зв’язок)
            x1 = t1.x; y1 = t1.y + 90;
            x2 = t2.x + t2.w; y2 = t2.y + 90;
            d = `M ${x1} ${y1} L ${x2} ${y2}`;
        }

        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;

        return `
                <g class="db-link-group ${isActive ? 'is-active' : ''} ${isDim ? 'is-dimmed' : ''}">
                    <!-- Фоновий ореол зв'язку -->
                    <path class="db-link-path-bg" d="${d}" />
                    <!-- Основна чітка векторна лінія -->
                    <path class="db-link-path-fg" d="${d}" />
                    <!-- Порт виходу (Primary Key) -->
                    <circle cx="${x1}" cy="${y1}" r="3.5" class="db-port-pk" />
                    <!-- Порт входу (Foreign Key) -->
                    <circle cx="${x2}" cy="${y2}" r="3.5" class="db-port-fk" />
                    <!-- Інформаційний бейдж при активному стані -->
                    ${isActive ? `
                        <rect class="db-link-badge-rect" x="${midX - 32}" y="${midY - 9}" width="64" height="18" rx="4" />
                        <text class="db-link-badge-text" x="${midX}" y="${midY}">1 : N</text>
                    ` : ''}
                </g>
            `;
    }).join('');

    linksGroup.innerHTML = linkElements;
}


export function getLockedTableId() {
    return lockedTableId;
}

export function selectDbTable(tableId, stage) {
    lockedTableId = tableId;
    hoveredTableId = tableId;
    if (stage) updateDbFocus(stage);
}
