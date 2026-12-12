/**
 * Дані ER-схеми коледжу (10 таблиць та 12 реляційних зв'язків) для Секції 04
 */

export const DB_10_TABLES = [
    // КОЛОНКА 1: БАЗОВІ ДОВІДНИКИ (x: 25, w: 275)
    {
        id: 'specialties',
        name: 'specialties',
        label: 'Спеціальності',
        icon: '📂',
        category: 'catalogs',
        x: 25, y: 15, w: 275, h: 135,
        tier: 'Довідник',
        desc: 'Базовий класифікатор освітніх програм коледжу. Регламентує стандарти підготовки фахових молодших бакалаврів.',
        dataDesc: 'Код спеціальності, офіційна назва, освітня кваліфікація.',
        relDesc: 'Батьківська таблиця (1:N) для академічних груп та навчального плану.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'code', type: 'VARCHAR(10)' },
            { name: 'name', type: 'VARCHAR(100)' },
            { name: 'qualification', type: 'VARCHAR(60)' }
        ]
    },
    {
        id: 'departments',
        name: 'departments',
        label: 'Кафедри & ЦК',
        icon: '🏛️',
        category: 'catalogs',
        x: 25, y: 175, w: 275, h: 135,
        tier: 'Довідник',
        desc: 'Обліковує випускові циклові комісії та кафедри коледжу, відповідальні за навчально-методичний процес.',
        dataDesc: 'Назва ЦК, ID голови комісії та закріплені кабінети.',
        relDesc: 'Зв’язок 1:1 з головою комісії та 1:N до викладачів.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'name', type: 'VARCHAR(150)' },
            { name: 'head_teacher_id', type: 'INT FK', isFk: true },
            { name: 'building_room', type: 'VARCHAR(30)' }
        ]
    },
    {
        id: 'classrooms',
        name: 'classrooms',
        label: 'Аудиторії & Лаб.',
        icon: '🖥️',
        category: 'catalogs',
        x: 25, y: 335, w: 275, h: 135,
        tier: 'Довідник',
        desc: 'Матеріальна база: спеціалізовані комп’ютерні класи, мережеві лабораторії та мультимедійні лекторії.',
        dataDesc: 'Номер аудиторії, місткість місць та прапорець ПК.',
        relDesc: 'Постачає доступні аудиторії у розклад занять для уникнення накладок при плануванні пар.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'room_num', type: 'VARCHAR(20)' },
            { name: 'seats_count', type: 'INT' },
            { name: 'pc_equipped', type: 'BOOLEAN' }
        ]
    },

    // КОЛОНКА 2: АКАДЕМІЧНА СТРУКТУРА (x: 415, w: 275)
    {
        id: 'academic_groups',
        name: 'academic_groups',
        label: 'Академічні групи',
        icon: '👥',
        category: 'academic',
        x: 415, y: 15, w: 275, h: 135,
        tier: 'Контингент',
        desc: 'Формує навчальні колективи студентів за фахом та роком вступу.',
        dataDesc: 'Шифр групи, номер курсу та зовнішній ключ спеціальності.',
        relDesc: 'Належить спеціальності; є батьківською для студентів та розкладу.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'specialty_id', type: 'INT FK', isFk: true },
            { name: 'group_code', type: 'VARCHAR(20)' },
            { name: 'study_year', type: 'INT' }
        ]
    },
    {
        id: 'teachers',
        name: 'teachers',
        label: 'Викладачі ЦК',
        icon: '👨‍🏫',
        category: 'academic',
        x: 415, y: 175, w: 275, h: 135,
        tier: 'Кадри',
        desc: 'Штат викладачів комп’ютерних дисциплін. Забезпечує проведення лекцій, лабораторних практикумів та сесій.',
        dataDesc: 'ПІБ викладача, педагогічна категорія / вчене звання (academic_rank) та зв’язок із ЦК.',
        relDesc: 'Належить до ЦК; призначається на пари у розкладі; очолює ЦК.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'department_id', type: 'INT FK', isFk: true },
            { name: 'full_name', type: 'VARCHAR(100)' },
            { name: 'academic_rank', type: 'VARCHAR(50)' }
        ]
    },
    {
        id: 'disciplines',
        name: 'disciplines',
        label: 'Дисципліни',
        icon: '📚',
        category: 'academic',
        x: 415, y: 335, w: 275, h: 135,
        tier: 'Навч. каталог',
        desc: 'Каталог фахових освітніх компонентів: Алгоритми, Бази даних, Комп’ютерні мережі, ШІ та Data Science.',
        dataDesc: 'Назва дисципліни, аудиторний обсяг годин та кредити ECTS.',
        relDesc: 'Включається у навчальний план та є основою для формування розкладу занять.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'title', type: 'VARCHAR(120)' },
            { name: 'total_hours', type: 'INT' },
            { name: 'ects_credits', type: 'DECIMAL(3,1)' }
        ]
    },

    // КОЛОНКА 3: ОПЕРАЦІЙНІ ТАБЛИЦІ (x: 805, w: 275)
    {
        id: 'students',
        name: 'students',
        label: 'Студенти',
        icon: '🎓',
        category: 'process',
        x: 805, y: 15, w: 275, h: 135,
        tier: 'Контингент',
        desc: 'Персональний облік контингенту здобувачів освіти коледжу, їхнього академічного рейтингу та груп.',
        dataDesc: 'Повне ПІБ студента, поточний рейтинговий бал успішності та ID групи.',
        relDesc: 'Входить до академічної групи; отримує оцінки в екзаменаційному журналі.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'group_id', type: 'INT FK', isFk: true },
            { name: 'full_name', type: 'VARCHAR(100)' },
            { name: 'rating_score', type: 'DECIMAL(4,2)' }
        ]
    },
    {
        id: 'curriculum',
        name: 'curriculum',
        label: 'Навчальний план',
        icon: '📋',
        category: 'process',
        x: 805, y: 175, w: 275, h: 135,
        tier: 'ОПП Стандарт',
        desc: 'Регламентує навчальну траєкторію: встановлює, які дисципліни вивчаються на спеціальності за семестрами.',
        dataDesc: 'Номер навчального семестру (1..8), зовнішні ключі спеціальності та дисципліни.',
        relDesc: 'Асоціативна таблиця 3NF: розв’язує зв’язок Many-to-Many між спеціальностями та дисциплінами без надмірності.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'specialty_id', type: 'INT FK', isFk: true },
            { name: 'discipline_id', type: 'INT FK', isFk: true },
            { name: 'semester', type: 'INT' }
        ]
    },
    {
        id: 'schedules',
        name: 'schedules',
        label: 'Розклад пар',
        icon: '🗓️',
        category: 'process',
        x: 805, y: 330, w: 275, h: 146,
        tier: 'Процес',
        desc: 'Диспетчер занять: координує пару викладача, студентську групу, предмет та аудиторію.',
        dataDesc: 'Зовнішні ключі group_id, discipline_id, teacher_id, room_id та номер пари в розкладі.',
        relDesc: 'Координує 4 довідники (група, викладач, предмет, аудиторія) та є джерелом занять для журналу оцінок.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'group_id', type: 'INT FK', isFk: true },
            { name: 'discipline_id', type: 'INT FK', isFk: true },
            { name: 'teacher_id', type: 'INT FK', isFk: true },
            { name: 'room_id', type: 'INT FK', isFk: true }
        ]
    },

    // КОЛОНКА 4: ТРАНЗАКЦІЙНИЙ ЖУРНАЛ (x: 1195, w: 380)
    {
        id: 'exam_grades',
        name: 'exam_grades',
        label: 'Відомості & Оцінки',
        icon: '📝',
        category: 'process',
        x: 1195, y: 15, w: 380, h: 178,
        tier: 'Транзакції',
        desc: 'Центральний транзакційний журнал: фіксує підсумкові бали студентів за екзамени, заліки та захисти проєктів.',
        dataDesc: 'ID студента, заняття, бал за 5-бальною шкалою та дата.',
        relDesc: 'Транзакційно поєднує студента та подію в розкладі з повною ACID-гарантією цілісності.',
        cols: [
            { name: 'id', type: 'INT PK', isPk: true },
            { name: 'student_id', type: 'INT FK', isFk: true },
            { name: 'schedule_id', type: 'INT FK', isFk: true },
            { name: 'score', type: 'INT (1..5)' },
            { name: 'exam_date', type: 'TIMESTAMP DEFAULT NOW()' }
        ]
    }
];

// 12 реляційних зв'язків (FK ➔ PK)
export const DB_RELATIONS = [
    { id: 'r_spec_groups', from: 'specialties', to: 'academic_groups', label: '1 : N (id ➔ specialty_id)' },
    { id: 'r_groups_stud', from: 'academic_groups', to: 'students', label: '1 : N (id ➔ group_id)' },
    { id: 'r_stud_grades', from: 'students', to: 'exam_grades', label: '1 : N (id ➔ student_id)' },
    { id: 'r_dept_teach', from: 'departments', to: 'teachers', label: '1 : N (id ➔ department_id)' },
    { id: 'r_teach_dept', from: 'teachers', to: 'departments', label: '1 : 1 (id ➔ head_teacher_id)' },
    { id: 'r_teach_sched', from: 'teachers', to: 'schedules', label: '1 : N (id ➔ teacher_id)' },
    { id: 'r_disc_sched', from: 'disciplines', to: 'schedules', label: '1 : N (id ➔ discipline_id)' },
    { id: 'r_rooms_sched', from: 'classrooms', to: 'schedules', label: '1 : N (id ➔ room_id)' },
    { id: 'r_spec_curr', from: 'specialties', to: 'curriculum', label: '1 : N (id ➔ specialty_id)' },
    { id: 'r_disc_curr', from: 'disciplines', to: 'curriculum', label: '1 : N (id ➔ discipline_id)' },
    { id: 'r_groups_sched', from: 'academic_groups', to: 'schedules', label: '1 : N (id ➔ group_id)' },
    { id: 'r_sched_grades', from: 'schedules', to: 'exam_grades', label: '1 : N (id ➔ schedule_id)' }
];
