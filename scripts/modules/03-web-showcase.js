/**
 * Секція 03: Дизайн і веб (Шоурум веб-проєктів та Figma 3D Cascade)
 */

import { $$ } from '../utils/dom.js';
import { onFirstVisible } from '../core/viewport.js';
import { WEB_PROJECTS } from '../data/web-projects.js';

let currentProjectIndex = 0;
let currentFrameIndex = 0;
let isTransitioning = false;

export function initWebShowcase() {
    const sec3 = document.getElementById('section-3');
    if (!sec3) return;

    const titleEl = document.getElementById('showcase-title');
    const descEl = document.getElementById('showcase-desc');
    const tagsContainer = document.getElementById('showcase-tags');
    const counterEl = document.getElementById('showcase-counter');
    const prevProjectBtn = document.getElementById('showcase-prev-btn');
    const nextProjectBtn = document.getElementById('showcase-next-btn');
    const selectorBtns = $$('.showcase-selector-btn', sec3);

    const cardEls = $$('.deck-card', sec3);
    const imgEls = [
        document.getElementById('deck-img-0'),
        document.getElementById('deck-img-1'),
        document.getElementById('deck-img-2')
    ];

    const slotMap = [
        ['slot-front', 'slot-mid', 'slot-back'],
        ['slot-back', 'slot-front', 'slot-mid'],
        ['slot-mid', 'slot-back', 'slot-front']
    ];

    const preloadedProjects = new Set([0]);
    function preloadProject(index) {
        const normalized = ((index % WEB_PROJECTS.length) + WEB_PROJECTS.length) % WEB_PROJECTS.length;
        if (preloadedProjects.has(normalized)) return;
        preloadedProjects.add(normalized);
        WEB_PROJECTS[normalized].frames.forEach((f) => {
            const img = new Image();
            img.decoding = 'async';
            img.src = f.src;
        });
    }

    // Лінивий прелоад сусідніх проєктів лише при наближенні до Секції 03 (не блокує Hero LCP)
    onFirstVisible(sec3, () => {
        preloadProject(1);
        preloadProject(WEB_PROJECTS.length - 1);
    }, { rootMargin: '350px 0px' });

    function setFrame(frameIdx, isHop = true) {
        if (frameIdx < 0) frameIdx = 2;
        if (frameIdx > 2) frameIdx = 0;
        const prevIndex = currentFrameIndex;
        currentFrameIndex = frameIdx;

        const slots = slotMap[currentFrameIndex];

        cardEls.forEach((card, idx) => {
            card.classList.remove(
                'deck-card--slot-front',
                'deck-card--slot-mid',
                'deck-card--slot-back',
                'deck-card--active',
                'deck-card--hop-to-front'
            );
            const slot = slots[idx];
            card.classList.add(`deck-card--${slot}`);

            if (slot === 'slot-front') {
                card.classList.add('deck-card--active');

                if (isHop && prevIndex !== currentFrameIndex) {
                    const fromMid = prevIndex === (currentFrameIndex + 2) % 3;
                    card.style.setProperty('--from-x', fromMid ? '20px' : '75px');
                    card.style.setProperty('--from-y', fromMid ? '12px' : '24px');
                    card.style.setProperty('--from-rot', fromMid ? '2deg' : '4.5deg');
                    card.style.setProperty('--from-scale', fromMid ? '0.93' : '0.86');

                    card.classList.add('deck-card--hop-to-front');
                    setTimeout(() => {
                        card.classList.remove('deck-card--hop-to-front');
                    }, 540);
                }
            }
        });
    }

    function updateProject(index) {
        if (index < 0) index = WEB_PROJECTS.length - 1;
        if (index >= WEB_PROJECTS.length) index = 0;
        if (isTransitioning || (index === currentProjectIndex && currentFrameIndex === 0)) return;

        const prevProjIndex = currentProjectIndex;
        currentProjectIndex = index;
        currentFrameIndex = 0;

        // Прелоад наступного та попереднього проєктів для миттєвих подальших переходів
        preloadProject(currentProjectIndex + 1);
        preloadProject(currentProjectIndex - 1);

        const proj = WEB_PROJECTS[currentProjectIndex];
        const isForward = (index > prevProjIndex) || (prevProjIndex === WEB_PROJECTS.length - 1 && index === 0);
        const inStart = isForward ? '100%' : '-100%';
        const outEnd = isForward ? '-100%' : '100%';

        if (titleEl) titleEl.textContent = proj.title;
        if (descEl) descEl.textContent = proj.desc;
        if (counterEl) counterEl.textContent = `${proj.id} / 0${WEB_PROJECTS.length}`;

        if (tagsContainer) {
            tagsContainer.textContent = '';
            proj.tags.forEach((tag) => {
                const t = document.createElement('span');
                t.className = 'showcase-tech-tag';
                t.textContent = tag;
                tagsContainer.appendChild(t);
            });
        }

        selectorBtns.forEach((btn, idx) => {
            btn.classList.toggle('showcase-selector-btn--active', idx === currentProjectIndex);
        });

        isTransitioning = true;
        const fanDuration = 560;
        const slideDelay = 120;
        const slideDuration = 300;

        setFrame(0, false);

        cardEls.forEach((card, i) => {
            card.classList.add(`deck-card--fan-${i}`);
            card.querySelectorAll('.deck-card__img--incoming').forEach((el) => el.remove());

            const currentImg = imgEls[i];
            if (!currentImg) return;

            const incomingImg = document.createElement('img');
            incomingImg.className = 'deck-card__img deck-card__img--incoming';
            incomingImg.src = proj.frames[i].src;
            incomingImg.alt = `${proj.title} — ${proj.frames[i].title}`;
            incomingImg.style.transform = `translateX(${inStart})`;
            incomingImg.style.transition = `transform ${slideDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
            card.appendChild(incomingImg);

            setTimeout(() => {
                currentImg.style.transition = `transform ${slideDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
                currentImg.style.transform = `translateX(${outEnd})`;
                incomingImg.style.transform = 'translateX(0)';
            }, slideDelay);

            setTimeout(() => {
                currentImg.style.transition = 'none';
                currentImg.style.transform = 'none';
                currentImg.src = proj.frames[i].src;
                currentImg.alt = `${proj.title} — ${proj.frames[i].title}`;
                incomingImg.remove();
            }, slideDelay + slideDuration + 30);
        });

        setTimeout(() => {
            cardEls.forEach((card, i) => {
                card.classList.remove(`deck-card--fan-${i}`);
            });
            isTransitioning = false;
        }, fanDuration + 30);
    }

    cardEls.forEach((card, idx) => {
        card.addEventListener('click', () => {
            if (isTransitioning) return;
            setFrame(currentFrameIndex !== idx ? idx : (currentFrameIndex + 1) % 3, true);
        });
    });

    if (prevProjectBtn) prevProjectBtn.addEventListener('click', () => updateProject(currentProjectIndex - 1));
    if (nextProjectBtn) nextProjectBtn.addEventListener('click', () => updateProject(currentProjectIndex + 1));
    selectorBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => updateProject(idx));
    });

    document.addEventListener('keydown', (e) => {
        if (document.querySelector('.is-open')) return;
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        const sec3Rect = sec3.getBoundingClientRect();
        const isSec3Visible = sec3Rect.top < window.innerHeight && sec3Rect.bottom > 0;
        if (!isSec3Visible || isTransitioning) return;

        if (e.key === 'ArrowLeft') setFrame(currentFrameIndex - 1, true);
        else if (e.key === 'ArrowRight') setFrame(currentFrameIndex + 1, true);
        else if (e.key === '1') setFrame(0, true);
        else if (e.key === '2') setFrame(1, true);
        else if (e.key === '3') setFrame(2, true);
    });

    const deckStage = document.getElementById('deck-stage');
    if (deckStage) {
        let touchStartX = 0;
        let touchStartY = 0;

        deckStage.addEventListener('touchstart', (e) => {
            if (e.touches?.[0]) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        deckStage.addEventListener('touchend', (e) => {
            if (e.changedTouches?.[0]) {
                const diffX = e.changedTouches[0].clientX - touchStartX;
                const diffY = e.changedTouches[0].clientY - touchStartY;
                if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
                    setFrame(diffX > 0 ? currentFrameIndex - 1 : currentFrameIndex + 1, true);
                }
            }
        }, { passive: true });
    }

    setFrame(0, false);
}
