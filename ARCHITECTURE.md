# Архітектурна документація проєкту: Дніпровський політехнічний фаховий коледж

> **Спеціальність:** F3 / 122 «Комп’ютерні науки»  
> **Освітньо-професійні програми:** «Комп’ютерний дизайн» (КД) та «Обслуговування програмних систем і комплексів» (ПР)  
> **Деплой:** Чистий статичний сайт (GitHub Pages / Live Server, без збірки)  
> **Архітектурний підхід:** Модульна компонентно-блочна архітектура (10 секцій + закріплена шапка + ліниве підвантаження важких інтерактивних модулів)

---

## 1. Дерево файлової структури проєкту

```text
E:\Коледж\Сайт\
├── .gitignore                             # Ігнорування тимчасових файлів та scratch/
├── .vscode/settings.json                  # Налаштування Live Server
├── index.html                             # Головний HTML-документ (<main>, паралельні CSS <link>, SEO, favicon)
├── ARCHITECTURE.md                        # Цей документ
│
├── img/                                   # Оптимізовані графічні асети (WebP + SVG)
│   ├── Figma/frames/                      # WebP-кадри 6 веб-макетів (1_1.webp - 6_3.webp)
│   ├── practice/                          # Фотографії кейсів практики (1.webp - 12.webp)
│   ├── Teacher/                           # Портрети викладачів (1.webp - 10.webp)
│   ├── logo.svg                           # Векторний логотип коледжу (та favicon)
│   ├── Коледж.webp                        # Світлина кампусу (LCP, fetchpriority="high")
│   ├── hero_design_illustration.webp      # 3D-ілюстрація ОПП «Комп’ютерний дизайн»
│   └── hero_software_illustration.webp    # 3D-ілюстрація ОПП «Програмні системи»
│
├── models/                                # 3D STL моделі для Секції 07 (1.stl - 8.stl)
│
├── styles/                                # Модульна система стилів (паралельні <link> у index.html)
│   ├── base/
│   │   ├── variables.css                  # Токени дизайну, семантичні поверхні (--surface-*), темна тема
│   │   ├── reset.css                      # Нормалізація браузерних стилів
│   │   ├── typography.css                 # Типографіка та заголовки
│   │   └── layout.css                     # Каркас секцій та адаптивні відступи
│   ├── components/
│   │   ├── header.css                     # Закріплена навігаційна шапка 01–10
│   │   └── tags.css                       # Теги програм та CTA-кнопки
│   ├── sections/
│   │   ├── 01-hero.css                    # Секція 01: Головний екран
│   │   ├── 02-programs.css                # Секція 02: ОПП КД та ПР
│   │   ├── 03-web-showcase.css            # Секція 03: Шоурум Figma 3D Cascade
│   │   ├── tech-lab/                      # Секція 04: Модульні стилі Tech Lab
│   │   │   ├── shell.css                  # Оболонка, вкладки, тулбар, сайдбар
│   │   │   ├── algo.css                   # Візуалізатори QuickSort, Dijkstra, BST, A*
│   │   │   ├── db-er.css                  # ER-схема БД та інспектор таблиць
│   │   │   ├── ai.css                     # K-Means, Регресія, метрики
│   │   │   ├── modal.css                  # Адаптивне модальне вікно інспектора
│   │   │   ├── responsive.css             # Адаптивні брейкпоінти Tech Lab
│   │   │   └── dark.css                   # Темна тема Tech Lab (на семантичних токенах)
│   │   ├── 05-practice.css                # Секція 05: Слайдер кейсів практики та модалка
│   │   ├── 06-teachers.css                # Секція 06: Команда викладачів та досьє
│   │   ├── 07-cad-viewer.css              # Секція 07: 3D CAD Showroom
│   │   ├── 08-careers.css                 # Секція 08: Професії випускників
│   │   ├── 09-work-spheres.css            # Секція 09: Сфери роботи
│   │   └── 10-admission.css               # Секція 10: Освіта та вступ
│   └── main.css                           # Зведений перелік імпортів (резервний)
│
└── scripts/                               # Модульний Vanilla JS (ES Modules)
    ├── main.js                            # Головна точка входу
    ├── utils/
    │   └── dom.js                         # Базові DOM/математичні хелпери
    ├── core/                              # Спільна інфраструктура
    │   ├── modal.js                       # Єдиний контролер модальних вікон (Esc, backdrop, scroll-lock)
    │   ├── viewport.js                    # Хелпери IntersectionObserver (lazy-init, автопауза)
    │   └── loader.js                      # Лінивий завантажувач Three.js із кешуванням Promise
    ├── data/                              # Відокремлені модулі контенту й даних
    │   ├── sections.js                    # Конфіг секцій 01–10 для шапки
    │   ├── web-projects.js                # 6 проєктів Figma
    │   ├── tech-lab-db.js                 # 10 таблиць та 12 зв'язків ER-схеми
    │   ├── practice-items.js              # 12 активних кейсів практики
    │   ├── teachers.js                    # Голова ЦК + 9 викладачів
    │   └── cad-models.js                  # 8 описів 3D-моделей
    └── modules/                           # Інтерактивні модулі секцій
        ├── site-header.js                 # Шапка, scroll-spy, плавні переходи по якорях
        ├── themes.js                      # Перемикач світлої / темної теми
        ├── 03-web-showcase.js             # 3D-каскад Figma + лінивий прелоад кадрів
        ├── 04-tech-lab.js                 # Оркестратор Tech Lab із динамічним import()
        ├── tech-lab/                      # Ліниво завантажувані підмодулі Tech Lab
        │   ├── shared.js                  # SVG-координати та сітка
        │   ├── algo/                      # index.js, quicksort.js, dijkstra.js, bst.js, astar-maze.js
        │   ├── db/er-lab.js               # Інтерактивна ER-схема
        │   └── ai/                        # index.js, kmeans.js, regression.js
        ├── 05-practice.js                 # Слайдер практики (rAF на вимогу + автопауза)
        ├── 06-teachers.js                 # Команда викладачів + делеговані події
        └── 07-cad-viewer.js               # WebGL Three.js (lazy CDN + пауза + кеш EdgesGeometry)
```

---

## 2. Мапінг інтерактивних модулів

| № | Блок | CSS | JS-модуль | Дані |
|---|---|---|---|---|
| **NAV** | Шапка та тема | `components/header.css` | `modules/site-header.js`, `modules/themes.js` | `data/sections.js` |
| **01–02** | Hero та Програми | `sections/01-hero.css`, `02-programs.css` | *(чистий HTML/CSS + глобальний smooth-scroll)* | — |
| **03** | Дизайн і веб | `sections/03-web-showcase.css` | `modules/03-web-showcase.js` | `data/web-projects.js` |
| **04** | Tech Lab | `sections/tech-lab/*.css` | `modules/04-tech-lab.js` + `tech-lab/*` (lazy `import()`) | `data/tech-lab-db.js` |
| **05** | Практика | `sections/05-practice.css` | `modules/05-practice.js` | `data/practice-items.js` |
| **06** | Викладачі | `sections/06-teachers.css` | `modules/06-teachers.js` | `data/teachers.js` |
| **07** | 3D CAD | `sections/07-cad-viewer.css` | `modules/07-cad-viewer.js` (lazy Three.js) | `data/cad-models.js` |
| **08–10** | Професії, Сфери, Вступ | `sections/08-careers.css`, `09-work-spheres.css`, `10-admission.css` | *(чистий HTML/CSS)* | — |

---

## 3. Ключові інженерні принципи

1. **Zero-build сумісність:** усе працює нативно в браузері (ES Modules + HTTP/2 паралельні `<link>`), без обов’язкового `npm run build` — готово до миттєвої публікації на GitHub Pages.
2. **Економія ресурсів у фоні:** `requestAnimationFrame` у Секції 05 зупиняється у спокої та поза viewport; WebGL у Секції 07 автоматично ставиться на паузу поза viewport і при прихованій вкладці.
3. **Ліниве завантаження важких підсистем:** підмодулі Tech Lab (`dijkstra`, `bst`, `astar-maze`, `er-lab`, `kmeans`, `regression`), Three.js CDN та додаткові кадри Figma завантажуються лише за потребою.
4. **Запобігання втраті динамічних класів:** перед рефакторингом CSS перевіряти класи, прив’язані до JS:
   `site-header--scrolled`, `site-header__pill--active`, `deck-card--slot-front`, `deck-card--slot-mid`, `deck-card--slot-back`, `deck-card--active`, `deck-card--hop-to-front`, `deck-card--fan-*`, `tech-lab-tab--active`, `lab-tool-btn--active`, `wave-card--active`, `is-open`, `cad-model-btn--active`, `cad-details--slide-left`, `cad-details--slide-right`.
