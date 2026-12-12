/**
 * Секція 05: Практична підготовка та портфоліо
 * Безкінечний горизонтальний слайдер кейсів + параметричне модальне вікно
 */

import { PRACTICE_ITEMS } from '../data/practice-items.js';
import { createModalController } from '../core/modal.js';
import { observeVisibility } from '../core/viewport.js';

function getCardMetrics() {
    const w = window.innerWidth;
    if (w <= 480) return { width: 290, spacing: 320 };
    if (w <= 768) return { width: 320, spacing: 360 };
    if (w <= 1024) return { width: 380, spacing: 430 };
    return { width: 440, spacing: 490 };
}

const TOTAL_CARDS = PRACTICE_ITEMS.length;
const TOTAL_CARDS_STR = String(TOTAL_CARDS).padStart(2, '0');
const LERP_FACTOR = 0.09;
const SETTLE_EPSILON = 0.08;

const DEFAULT_HEADINGS = {
    specialityLabel: 'Спеціальність',
    practiceTypeLabel: 'Вид практики',
    courseLabel: 'Курс навчання',
    durationLabel: 'Тривалість',
    toolsHeading: 'Використаний стек та інструменти:',
    goalHeading: 'Мета та цілі практики:',
    tasksHeading: 'Що було виконано студентом:',
    resultHeading: 'Результат для портфоліо:'
};

let CARD_WIDTH = 440;
let CARD_SPACING = 490;
let TOTAL_LENGTH = TOTAL_CARDS * CARD_SPACING;

let currentScroll = 0;
let targetScroll = 0;
let activeCardIndex = -1;
let cachedViewportWidth = 1728;
let isSectionVisible = true;
let rafId = null;

// Стан вказівника (миша / тач)
let isPointerDown = false;
let isActualDrag = false;
let startPointerX = 0;
let startPointerY = 0;
let lastPointerX = 0;
let pointerStartTime = 0;
let dragVelocity = 0;
let clickedCardElement = null;

// DOM-елементи
let sectionEl = null;
let containerEl = null;
let viewportEl = null;
let counterEl = null;
let progressBarEl = null;
let prevBtn = null;
let nextBtn = null;
let actionHintEl = null;
let cardElements = [];

// Модальне вікно
let modalEl = null;
let modalController = null;
let currentModalIndex = 0;

function syncMetrics() {
    const prevSpacing = CARD_SPACING;
    const metrics = getCardMetrics();
    CARD_WIDTH = metrics.width;
    CARD_SPACING = metrics.spacing;
    TOTAL_LENGTH = TOTAL_CARDS * CARD_SPACING;
    if (containerEl) {
        cachedViewportWidth = containerEl.clientWidth || 1728;
    }
    if (prevSpacing !== CARD_SPACING && activeCardIndex >= 0) {
        currentScroll = activeCardIndex * CARD_SPACING;
        targetScroll = currentScroll;
    }
}

function scheduleRender() {
    if (rafId !== null || !isSectionVisible) return;
    rafId = requestAnimationFrame(updateLoop);
}

function stopRender() {
    if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
    }
}

function renderCards() {
    viewportEl.textContent = '';
    cardElements = [];

    const frag = document.createDocumentFragment();

    PRACTICE_ITEMS.forEach((item, index) => {
        const card = document.createElement('article');
        card.className = `wave-card wave-card--${item.program}`;
        card.dataset.index = index;
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Кейс ${item.num}: ${item.title}. Натисніть для перегляду деталей`);

        card.innerHTML = `
            <div class="wave-card__media">
                <img src="${item.image}" alt="${item.title}" class="wave-card__img" loading="lazy" decoding="async">
                <div class="wave-card__badge-overlay">
                    <span class="wave-card__program-dot"></span>
                    <span class="wave-card__program-label">${item.programName}</span>
                </div>
                <div class="wave-card__zoom-hint" title="Відкрити деталі">
                    <span>↗</span>
                </div>
            </div>
            <div class="wave-card__content">
                <div class="wave-card__meta">
                    <span class="wave-card__tag">${item.tag}</span>
                    <span class="wave-card__num">${item.num}</span>
                </div>
                <h3 class="wave-card__title" title="${item.title}">${item.title}</h3>
                <p class="wave-card__desc">${item.excerpt}</p>
            </div>
        `;

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(index);
            }
        });

        frag.appendChild(card);
        cardElements.push(card);
    });

    viewportEl.appendChild(frag);
}

function renderFrame() {
    const halfView = cachedViewportWidth / 2;
    const cardHalf = CARD_WIDTH / 2;
    const fullExit = halfView + cardHalf + 60;
    const fadeStart = halfView - cardHalf - 80;

    const rawIndex = Math.round(currentScroll / CARD_SPACING);
    const newActiveIndex = ((rawIndex % TOTAL_CARDS) + TOTAL_CARDS) % TOTAL_CARDS;

    if (newActiveIndex !== activeCardIndex) {
        activeCardIndex = newActiveIndex;
        updateCounter();
        if (progressBarEl) {
            progressBarEl.style.width = `${((activeCardIndex + 1) / TOTAL_CARDS) * 100}%`;
        }
    }

    for (let i = 0; i < TOTAL_CARDS; i++) {
        const card = cardElements[i];
        if (!card) continue;

        let offset = (i * CARD_SPACING - currentScroll) % TOTAL_LENGTH;
        if (offset > TOTAL_LENGTH / 2) offset -= TOTAL_LENGTH;
        if (offset < -TOTAL_LENGTH / 2) offset += TOTAL_LENGTH;

        const dist = Math.abs(offset);

        if (dist > fullExit) {
            if (card.style.display !== 'none') card.style.display = 'none';
            continue;
        }

        if (card.style.display !== 'flex') card.style.display = 'flex';

        let opacity = 1;
        if (dist > fadeStart) {
            const progress = (dist - fadeStart) / (fullExit - fadeStart);
            const clamped = Math.min(1, Math.max(0, progress));
            opacity = 0.5 * (1 + Math.cos(clamped * Math.PI));
        }

        card.classList.toggle('wave-card--active', i === activeCardIndex);
        card.style.transform = `translate3d(${offset.toFixed(1)}px, 0px, 0px)`;
        card.style.opacity = opacity.toFixed(3);
    }
}

function updateLoop() {
    rafId = null;
    if (!isSectionVisible) return;

    const diff = targetScroll - currentScroll;
    if (Math.abs(diff) <= SETTLE_EPSILON && !isPointerDown) {
        currentScroll = targetScroll;
    } else {
        currentScroll += diff * LERP_FACTOR;
    }

    if (currentScroll > TOTAL_LENGTH * 10 || currentScroll < -TOTAL_LENGTH * 10) {
        const shift = Math.floor(currentScroll / TOTAL_LENGTH) * TOTAL_LENGTH;
        currentScroll -= shift;
        targetScroll -= shift;
    }

    renderFrame();

    // Зупиняємо rAF, коли інерція повністю заспокоїлася (0% CPU у спокої!)
    if (isPointerDown || Math.abs(targetScroll - currentScroll) > SETTLE_EPSILON) {
        rafId = requestAnimationFrame(updateLoop);
    }
}

function updateCounter() {
    if (!counterEl) return;
    const displayNum = String(activeCardIndex + 1).padStart(2, '0');
    counterEl.textContent = `${displayNum} / ${TOTAL_CARDS_STR}`;
}

function stepBy(deltaCards) {
    targetScroll = Math.round(targetScroll / CARD_SPACING) * CARD_SPACING + deltaCards * CARD_SPACING;
    scheduleRender();
}

function bindEvents() {
    // Горизонтальний скрол трекпадом або Shift+коліщатко; вертикальний скрол сторінки НЕ блокується
    containerEl.addEventListener('wheel', (e) => {
        const isHorizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
        if (!isHorizontalIntent) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        targetScroll += delta * 1.15;
        scheduleRender();
    }, { passive: false });

    containerEl.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;

        isPointerDown = true;
        isActualDrag = false;
        startPointerX = e.clientX;
        startPointerY = e.clientY;
        lastPointerX = e.clientX;
        pointerStartTime = performance.now();
        dragVelocity = 0;
        clickedCardElement = e.target.closest('.wave-card');
    });

    window.addEventListener('pointermove', (e) => {
        if (!isPointerDown) return;

        const dx = e.clientX - lastPointerX;
        const totalDist = Math.hypot(e.clientX - startPointerX, e.clientY - startPointerY);

        if (totalDist > 8) {
            isActualDrag = true;
            containerEl.classList.add('is-dragging');
        }

        if (isActualDrag) {
            targetScroll -= dx * 1.18;
            currentScroll -= dx * 1.18;

            const now = performance.now();
            const dt = now - pointerStartTime;
            if (dt > 10) {
                dragVelocity = -dx / dt;
                pointerStartTime = now;
            }
            scheduleRender();
        }

        lastPointerX = e.clientX;
    });

    const handlePointerEnd = (e) => {
        if (!isPointerDown) return;
        isPointerDown = false;
        containerEl.classList.remove('is-dragging');

        if (isActualDrag) {
            if (Math.abs(dragVelocity) > 0.05) {
                targetScroll += dragVelocity * 160;
            } else {
                targetScroll = Math.round(targetScroll / CARD_SPACING) * CARD_SPACING;
            }
            scheduleRender();
        } else {
            const card = clickedCardElement || e.target?.closest?.('.wave-card');
            if (card) {
                const idx = parseInt(card.dataset.index, 10);
                if (!Number.isNaN(idx)) {
                    openModal(idx);
                }
            }
        }

        clickedCardElement = null;
    };

    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            stepBy(-1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            stepBy(1);
        });
    }

    if (actionHintEl) {
        actionHintEl.addEventListener('click', () => openModal(Math.max(0, activeCardIndex)));
    }

    window.addEventListener('keydown', (e) => {
        if (modalController?.isOpen()) return;
        if (!isSectionVisible) return;

        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        if (e.key === 'ArrowLeft') stepBy(-1);
        else if (e.key === 'ArrowRight') stepBy(1);
    });
}

function initModal() {
    modalEl = modalEl || document.getElementById('practice-detail-modal');
    if (!modalEl) return;

    modalController = createModalController(modalEl, {
        backdropSelector: '.practice-modal__backdrop',
        closeSelector: '.btn-modal-close, .btn-modal-done',
        onKeyDown: (e) => {
            if (e.key === 'ArrowLeft') {
                populateModal((currentModalIndex - 1 + TOTAL_CARDS) % TOTAL_CARDS);
            } else if (e.key === 'ArrowRight') {
                populateModal((currentModalIndex + 1) % TOTAL_CARDS);
            }
        }
    });

    const modalPrevBtn = modalEl.querySelector('#modal-case-prev');
    const modalNextBtn = modalEl.querySelector('#modal-case-next');

    if (modalPrevBtn) {
        modalPrevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            populateModal((currentModalIndex - 1 + TOTAL_CARDS) % TOTAL_CARDS);
        });
    }

    if (modalNextBtn) {
        modalNextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            populateModal((currentModalIndex + 1) % TOTAL_CARDS);
        });
    }
}

function openModal(index) {
    if (!modalEl || !modalController) return;
    populateModal(index);
    modalController.open();
}

function populateModal(index) {
    currentModalIndex = index;
    const item = PRACTICE_ITEMS[index];
    if (!item || !modalEl) return;
    const m = item.modal || {};

    const badgeEl = modalEl.querySelector('#modal-program-badge');
    const badgeText = modalEl.querySelector('#modal-program-text');
    const caseNumber = modalEl.querySelector('#modal-case-number');

    if (badgeEl) badgeEl.className = `practice-modal__badge practice-modal__badge--${item.program}`;
    if (badgeText) badgeText.textContent = item.programName;
    if (caseNumber) caseNumber.textContent = `КЕЙС ${item.num} / ${TOTAL_CARDS_STR}`;

    const imgEl = modalEl.querySelector('#modal-item-img');
    if (imgEl) {
        imgEl.src = item.image;
        imgEl.alt = item.title;
    }

    const specsGridEl = modalEl.querySelector('#modal-specs-grid');
    if (specsGridEl) {
        const specs = Array.isArray(m.specs) && m.specs.length > 0
            ? m.specs
            : [
                { label: m.specialityLabel || DEFAULT_HEADINGS.specialityLabel, value: m.speciality },
                { label: m.practiceTypeLabel || DEFAULT_HEADINGS.practiceTypeLabel, value: m.practiceType },
                { label: m.courseLabel || DEFAULT_HEADINGS.courseLabel, value: m.course },
                { label: m.durationLabel || DEFAULT_HEADINGS.durationLabel, value: m.duration }
            ];

        specsGridEl.textContent = '';
        specs.forEach((spec) => {
            if (!spec || !spec.label) return;
            const itemDiv = document.createElement('div');
            itemDiv.className = 'practice-spec-item';

            const labelEl = document.createElement('div');
            labelEl.className = 'practice-spec-label';
            labelEl.textContent = spec.label;

            const valueEl = document.createElement('div');
            valueEl.className = 'practice-spec-value';
            valueEl.textContent = spec.value === undefined || spec.value === null || spec.value === ''
                ? '—'
                : String(spec.value);

            itemDiv.append(labelEl, valueEl);
            specsGridEl.appendChild(itemDiv);
        });
    }

    const tipNum = modalEl.querySelector('#modal-tip-num');
    if (tipNum) tipNum.textContent = item.id;

    const tagEl = modalEl.querySelector('#modal-item-tag');
    if (tagEl) {
        tagEl.textContent = item.tag;
        tagEl.className = `practice-modal__tag practice-modal__tag--${item.program}`;
    }

    const titleEl = modalEl.querySelector('#modal-item-title');
    if (titleEl) titleEl.textContent = item.title;

    const subEl = modalEl.querySelector('#modal-item-subtitle');
    if (subEl) subEl.textContent = m.subtitle || '';

    renderOptionalListSection(modalEl, {
        sectionId: '#modal-section-tools',
        headingId: '#modal-heading-tools',
        listId: '#modal-item-tools',
        rawValue: m.tools,
        heading: m.toolsHeading || DEFAULT_HEADINGS.toolsHeading,
        tagName: 'span',
        itemClass: 'practice-tool-pill'
    });

    renderOptionalTextSection(modalEl, {
        sectionId: '#modal-section-goal',
        headingId: '#modal-heading-goal',
        textId: '#modal-item-goal',
        rawValue: m.goal,
        heading: m.goalHeading || DEFAULT_HEADINGS.goalHeading
    });

    renderOptionalListSection(modalEl, {
        sectionId: '#modal-section-tasks',
        headingId: '#modal-heading-tasks',
        listId: '#modal-item-tasks',
        rawValue: m.tasks,
        heading: m.tasksHeading || DEFAULT_HEADINGS.tasksHeading,
        tagName: 'li'
    });

    renderOptionalTextSection(modalEl, {
        sectionId: '#modal-section-result',
        headingId: '#modal-heading-result',
        textId: '#modal-item-result',
        rawValue: m.result,
        heading: m.resultHeading || DEFAULT_HEADINGS.resultHeading
    });
}

function renderOptionalTextSection(root, { sectionId, headingId, textId, rawValue, heading }) {
    const sec = root.querySelector(sectionId);
    if (!sec) return;
    if (rawValue === false || rawValue === null || !rawValue) {
        sec.style.display = 'none';
        return;
    }
    sec.style.display = '';
    const headingEl = root.querySelector(headingId);
    const textEl = root.querySelector(textId);
    if (headingEl) headingEl.textContent = heading;
    if (textEl) textEl.textContent = rawValue;
}

function renderOptionalListSection(root, { sectionId, headingId, listId, rawValue, heading, tagName, itemClass }) {
    const sec = root.querySelector(sectionId);
    if (!sec) return;
    const list = Array.isArray(rawValue) ? rawValue : [];
    if (rawValue === false || rawValue === null || list.length === 0) {
        sec.style.display = 'none';
        return;
    }
    sec.style.display = '';
    const headingEl = root.querySelector(headingId);
    const listEl = root.querySelector(listId);
    if (headingEl) headingEl.textContent = heading;
    if (listEl) {
        listEl.textContent = '';
        list.forEach((entry) => {
            const el = document.createElement(tagName);
            if (itemClass) el.className = itemClass;
            el.textContent = entry;
            listEl.appendChild(el);
        });
    }
}

export function initPracticeSlider() {
    sectionEl = document.getElementById('section-5');
    containerEl = document.getElementById('practice-wave-container');
    viewportEl = document.getElementById('wave-cards-viewport');
    counterEl = document.getElementById('wave-counter-val');
    progressBarEl = document.getElementById('wave-progress-bar');
    prevBtn = document.getElementById('btn-wave-prev');
    nextBtn = document.getElementById('btn-wave-next');
    actionHintEl = document.getElementById('wave-action-hint');
    modalEl = document.getElementById('practice-detail-modal');

    if (!containerEl || !viewportEl) return;

    syncMetrics();
    renderCards();
    initModal();
    bindEvents();
    renderFrame();

    const onResize = () => {
        syncMetrics();
        renderFrame();
    };

    if ('ResizeObserver' in window) {
        new ResizeObserver(onResize).observe(containerEl);
    }
    window.addEventListener('resize', onResize, { passive: true });

    observeVisibility(sectionEl || containerEl, {
        rootMargin: '200px 0px',
        onEnter: () => {
            isSectionVisible = true;
            syncMetrics();
            renderFrame();
            if (Math.abs(targetScroll - currentScroll) > SETTLE_EPSILON) {
                scheduleRender();
            }
        },
        onLeave: () => {
            isSectionVisible = false;
            stopRender();
        }
    });
}
