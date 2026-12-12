/**
 * Секція 06: Команда викладачів (ПР та КД)
 * Split-лейаут: Голова ЦК ліворуч + 9 викладачів у сітці праворуч + модалка досьє
 */

import { HEAD_TEACHER_DATA, TEACHERS_DATA } from '../data/teachers.js';
import { createModalController } from '../core/modal.js';

const PORTRAIT_POSITION_MAP = {
    5: '50% 12%',
    8: 'center top',
    10: 'center 8%'
};

let modalEl = null;
let modalController = null;

function getPortraitPosition(id) {
    return PORTRAIT_POSITION_MAP[id] || 'center 15%';
}

function renderCardsGrid() {
    const grid = document.querySelector('.team-cards-grid');
    if (!grid) return;

    grid.innerHTML = TEACHERS_DATA.map((t, i) => {
        const [lastName = '', firstName = '', patronymic = ''] = t.name.split(' ');
        const objPos = getPortraitPosition(t.id);

        return `
            <div class="team-card" data-teacher-index="${i}" tabindex="0" role="button" aria-label="Викладач: ${t.name}">
                <div class="team-card__media">
                    <img src="${t.photo}" alt="${t.name}" class="team-card__img" style="object-position: ${objPos};" loading="lazy" decoding="async">
                    <div class="team-card__overlay"></div>
                </div>
                <div class="team-card__body">
                    <div class="team-card__name">
                        <span class="name-last">${lastName}</span>
                        <span class="name-first">${firstName}</span>
                        <span class="name-patronymic">${patronymic}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Делегування кліку та клавіатури на контейнері сітки
    grid.addEventListener('click', (e) => {
        const card = e.target.closest('.team-card[data-teacher-index]');
        if (!card) return;
        const idx = parseInt(card.dataset.teacherIndex, 10);
        if (!Number.isNaN(idx)) openModal(idx);
    });

    grid.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.team-card[data-teacher-index]');
        if (!card) return;
        e.preventDefault();
        const idx = parseInt(card.dataset.teacherIndex, 10);
        if (!Number.isNaN(idx)) openModal(idx);
    });
}

function openModal(target) {
    if (!modalEl || !modalController) return;

    const teacherData = target === 'head'
        ? HEAD_TEACHER_DATA
        : TEACHERS_DATA[typeof target === 'number' ? target : parseInt(target, 10)];

    if (!teacherData) return;
    populateModalData(teacherData);
    modalController.open();
}

function populateModalData(t) {
    const imgEl = modalEl.querySelector('#teacher-modal-img');
    if (imgEl) {
        imgEl.src = t.photo;
        imgEl.alt = t.name;
        imgEl.style.objectPosition = getPortraitPosition(t.id);
    }

    const setText = (selector, text) => {
        const el = modalEl.querySelector(selector);
        if (el) el.textContent = text;
    };

    setText('#teacher-modal-name', t.name);
    setText('#teacher-modal-pos', `Посада: ${t.position}`);
    setText('#teacher-modal-education', t.education);
    setText('#teacher-modal-speciality', t.speciality);
    setText('#teacher-modal-qualification', t.qualification);
    setText('#teacher-modal-category', t.category);
    setText('#teacher-modal-experience', t.experience);

    const discContainer = modalEl.querySelector('#teacher-modal-disciplines');
    if (discContainer) {
        discContainer.textContent = '';
        t.disciplines.forEach((d) => {
            const pill = document.createElement('span');
            pill.className = 'teacher-modal__discipline-pill';
            pill.textContent = d;
            discContainer.appendChild(pill);
        });
    }
}

export function initTeachers() {
    renderCardsGrid();

    const spotlightStage = document.getElementById('spotlight-stage');
    if (spotlightStage) {
        spotlightStage.addEventListener('click', () => openModal('head'));
        spotlightStage.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal('head');
            }
        });
    }

    const ctaBtn = document.getElementById('btn-spotlight-dossier');
    if (ctaBtn) {
        ctaBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal('head');
        });
    }

    modalEl = document.getElementById('teacher-detail-modal');
    modalController = createModalController(modalEl, {
        backdropSelector: '.teacher-modal__backdrop',
        closeSelector: '#btn-teacher-close, .teacher-modal__close-btn'
    });
}
