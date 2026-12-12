/**
 * Дніпровський політехнічний фаховий коледж
 * Освітній напрям «Комп'ютерні науки»
 * Головна точка входу додатку (Application Entry Point)
 */

import { initSiteHeader } from './modules/site-header.js';
import { initThemes } from './modules/themes.js';
import { initWebShowcase } from './modules/03-web-showcase.js';
import { initTechLab } from './modules/04-tech-lab.js';
import { initPracticeSlider } from './modules/05-practice.js';
import { initTeachers } from './modules/06-teachers.js';
import { initCadViewer } from './modules/07-cad-viewer.js';

function initApp() {
    initSiteHeader();
    initThemes();
    initWebShowcase();
    initTechLab();
    initPracticeSlider();
    initTeachers();
    initCadViewer();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
