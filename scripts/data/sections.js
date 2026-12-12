/**
 * Конфігурація 10 навігаційних секцій сайту для фіксованої шапки
 */

export const SECTIONS_CONFIG = [
    {
        id: 'section-1',
        num: '01',
        shortTitle: 'Головна',
        fullTitle: 'Головна сторінка',
        nextId: 'section-2',
        nextLabel: '02 Знайомство з програмами',
        isLast: false
    },
    {
        id: 'section-2',
        num: '02',
        shortTitle: 'Програми',
        fullTitle: 'Знайомство з програмами',
        nextId: 'section-3',
        nextLabel: '03 Дизайн, веб і цифрові продукти',
        isLast: false
    },
    {
        id: 'section-3',
        num: '03',
        shortTitle: 'Дизайн і веб',
        fullTitle: 'Дизайн і веб · Проєкти',
        nextId: 'section-4',
        nextLabel: '04 Програмування, дані та системи',
        isLast: false
    },
    {
        id: 'section-4',
        num: '04',
        shortTitle: 'Код і системи',
        fullTitle: 'Код, дані та системи',
        nextId: 'section-5',
        nextLabel: '05 Новини та події',
        isLast: false
    },
    {
        id: 'section-5',
        num: '05',
        shortTitle: 'Новини',
        fullTitle: 'Новини та події',
        nextId: 'section-6',
        nextLabel: '06 Команда викладачів',
        isLast: false
    },
    {
        id: 'section-6',
        num: '06',
        shortTitle: 'Команда',
        fullTitle: 'Команда викладачів ПР та КД',
        nextId: 'section-7',
        nextLabel: '07 3D-моделювання',
        isLast: false
    },
    {
        id: 'section-7',
        num: '07',
        shortTitle: '3D-моделі',
        fullTitle: '3D-моделювання та CAD',
        nextId: 'section-8',
        nextLabel: '08 Професії випускників',
        isLast: false
    },
    {
        id: 'section-8',
        num: '08',
        shortTitle: 'Професії',
        fullTitle: 'Професії випускників',
        nextId: 'section-9',
        nextLabel: '09 Де застосувати свої навички',
        isLast: false
    },
    {
        id: 'section-9',
        num: '09',
        shortTitle: 'Кар’єра',
        fullTitle: 'Де працювати та стажування',
        nextId: 'section-10',
        nextLabel: '10 Продовження освіти та вступ',
        isLast: false
    },
    {
        id: 'section-10',
        num: '10',
        shortTitle: 'Вступ',
        fullTitle: 'Освіта та вступ до коледжу',
        nextId: 'section-1',
        nextLabel: 'До початку сайту',
        isLast: true
    }
];
