/**
 * Fixed Site Header & Real-Time Section Tracking
 * Керування єдиною закріпленою шапкою сайту (навігація, активні пігулки 01-10, переходи)
 */

import { $$ } from '../utils/dom.js';
import { SECTIONS_CONFIG } from '../data/sections.js';

let headerEl = null;
let pillsList = [];
let sectionElements = [];
let currentNameEl = null;
let nextBtnEl = null;
let nextLabelEl = null;
let nextArrowEl = null;
let activeIndex = -1;
let ticking = false;

export function initSiteHeader() {
    headerEl = document.getElementById('site-header');
    if (!headerEl) return;

    pillsList = $$('.site-header__pill', headerEl);
    sectionElements = SECTIONS_CONFIG.map((cfg) => document.getElementById(cfg.id));
    currentNameEl = document.getElementById('hdr-current-title');
    nextBtnEl = document.getElementById('hdr-next-btn');
    nextLabelEl = document.getElementById('hdr-next-label');
    nextArrowEl = document.getElementById('hdr-next-arrow');

    // Плавний скрол для всіх внутрішніх якорів сайту (#section-1 .. #section-10)
    document.addEventListener('click', handleAnchorClick);

    // Відстеження скролу для оновлення активного розділу
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    updateActiveSection();
}

function handleAnchorClick(e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') return;

    const targetEl = document.querySelector(targetId);
    if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
    }
}

function onScroll() {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateActiveSection();
            ticking = false;
        });
        ticking = true;
    }
}

function updateActiveSection() {
    const scrollY = window.scrollY || window.pageYOffset;
    const windowHeight = window.innerHeight;
    const checkLine = scrollY + windowHeight * 0.35;

    if (headerEl) {
        headerEl.classList.toggle('site-header--scrolled', scrollY > 20);
    }

    let foundIdx = 0;
    for (let i = 0; i < sectionElements.length; i++) {
        const sec = sectionElements[i];
        if (!sec) continue;
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        if (checkLine >= top && checkLine < top + height) {
            foundIdx = i;
            break;
        } else if (checkLine >= top) {
            foundIdx = i;
        }
    }

    if ((windowHeight + scrollY) >= document.documentElement.scrollHeight - 50) {
        foundIdx = SECTIONS_CONFIG.length - 1;
    }

    if (foundIdx !== activeIndex || !pillsList[foundIdx]?.classList.contains('site-header__pill--active')) {
        activeIndex = foundIdx;
        applyActiveSection(activeIndex);
    }
}

function applyActiveSection(index) {
    const config = SECTIONS_CONFIG[index];
    if (!config) return;

    pillsList.forEach((pill, idx) => {
        const isActive = idx === index;
        pill.classList.toggle('site-header__pill--active', isActive);
        if (isActive) {
            pill.setAttribute('aria-current', 'page');
            if (pill.scrollIntoView && window.innerWidth <= 1024) {
                try {
                    pill.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                } catch (_) {}
            }
        } else {
            pill.removeAttribute('aria-current');
        }
    });

    if (currentNameEl) {
        currentNameEl.textContent = `${config.num} · ${config.shortTitle}`;
        currentNameEl.title = config.fullTitle;
    }

    if (nextBtnEl && nextLabelEl) {
        nextBtnEl.setAttribute('href', `#${config.nextId}`);
        nextLabelEl.textContent = config.nextLabel;

        if (nextArrowEl) {
            if (config.isLast) {
                nextArrowEl.textContent = '↑';
                nextBtnEl.title = 'Повернутися на початок сайту';
            } else {
                nextArrowEl.textContent = '↓';
                nextBtnEl.title = `Перейти до розділу: ${config.nextLabel}`;
            }
        }
    }
}
