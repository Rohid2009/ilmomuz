(function () {
  "use strict";
  const dictionaries = {
    en: {
      "Главное меню":"Main menu", "Аналитика":"Analytics", "Тестирование":"Testing", "Склад":"Inventory", "Администрирование":"Administration",
      "Студенты":"Students", "Группы":"Groups", "Расписание занятий":"Class schedule", "Финансовые операции":"Financial transactions", "Финансовые операц.":"Financial transactions", "СМС оповещения":"SMS notifications", "Задачи сотрудников":"Staff tasks", "Статистика":"Statistics", "Графики":"Charts", "Отчеты":"Reports", "Тематики вопросов":"Question topics", "Банк вопросов":"Question bank", "Продажа товаров":"Product sales", "Остатки":"Stock", "Остатки товаров":"Stock", "Приходные накладные":"Goods receipts", "Приходные наклад.":"Goods receipts", "Прайс-лист":"Price list", "Справочник товаров":"Products", "Категории товаров":"Product categories", "Филиалы":"Branches", "Курсы":"Courses", "Статьи расх. и прих.":"Income and expense items", "Пользователи":"Users", "Тарифы":"Plans", "Виды оценок":"Grade types", "Уровни курсов":"Course levels", "Шаблоны журнала":"Journal templates", "Шаблоны СМС":"SMS templates", "Шаблоны печатных форм":"Print templates", "Главная":"Home", "Мой профиль":"My profile", "Профиль":"Profile", "Директор":"Director",
      "Язык":"Language", "Найти студента, группу, платёж...":"Search students, groups, payments...", "Поиск...":"Search...", "Добавить":"Add", "Добавить запись":"Add record", "Отправить СМС":"Send SMS", "Добавить занятие":"Add class", "Добавить задачу":"Add task", "Изменить":"Edit", "Удалить":"Delete", "Сохранить":"Save", "Отмена":"Cancel", "Поиск":"Search", "Фильтр":"Filter", "Показать":"Show", "Записей":"Records", "На странице":"Per page", "Действия":"Actions", "Статус":"Status", "Группа":"Group", "Филиал":"Branch", "Категория":"Category", "Остаток":"Stock", "Название":"Name", "Телефон":"Phone", "Дата":"Date", "Сумма":"Amount", "Цена":"Price", "Количество":"Quantity", "Ед. изм.":"Unit", "Артикул":"SKU", "Кому":"To", "Событие":"Event", "Текст СМС":"SMS text", "Студент":"Student", "Опекун":"Guardian", "Активен":"Active", "Активна":"Active", "Неактивен":"Inactive", "Новый":"New", "Новые":"New", "В работе":"In progress", "Готово":"Done", "Черновик":"Draft", "Да":"Yes", "Нет":"No", "Все":"All", "Всего":"Total", "Нет данных":"No data", "Записей не найдено":"No records found", "Выберите":"Select", "Все операции →":"All transactions →", "Все задачи →":"All tasks →"
    },
    tg: {
      "Главное меню":"Менюи асосӣ", "Аналитика":"Таҳлил", "Тестирование":"Санҷиш", "Склад":"Анбор", "Администрирование":"Идоракунӣ",
      "Студенты":"Донишҷӯён", "Группы":"Гурӯҳҳо", "Расписание занятий":"Ҷадвали дарсҳо", "Финансовые операции":"Амалиёти молиявӣ", "Финансовые операц.":"Амалиёти молиявӣ", "СМС оповещения":"Огоҳиномаҳои SMS", "Задачи сотрудников":"Вазифаҳои кормандон", "Статистика":"Омор", "Графики":"Ҷадвалҳо", "Отчеты":"Ҳисоботҳо", "Тематики вопросов":"Мавзӯъҳои саволҳо", "Банк вопросов":"Бонки саволҳо", "Продажа товаров":"Фурӯши молҳо", "Остатки":"Бақия", "Остатки товаров":"Бақияи молҳо", "Приходные накладные":"Воридоти мол", "Приходные наклад.":"Воридоти мол", "Прайс-лист":"Нархнома", "Справочник товаров":"Феҳристи молҳо", "Категории товаров":"Категорияҳои молҳо", "Филиалы":"Филиалҳо", "Курсы":"Курсҳо", "Статьи расх. и прих.":"Моддаҳои даромад ва хароҷот", "Пользователи":"Корбарон", "Тарифы":"Тарифҳо", "Виды оценок":"Намудҳои баҳо", "Уровни курсов":"Сатҳҳои курс", "Шаблоны журнала":"Қолабҳои журнал", "Шаблоны СМС":"Қолабҳои SMS", "Шаблоны печатных форм":"Қолабҳои чоп", "Главная":"Саҳифаи асосӣ", "Мой профиль":"Профили ман", "Профиль":"Профил", "Директор":"Директор",
      "Язык":"Забон", "Найти студента, группу, платёж...":"Ҷустуҷӯи донишҷӯ, гурӯҳ, пардохт...", "Поиск...":"Ҷустуҷӯ...", "Добавить":"Илова кардан", "Добавить запись":"Иловаи сабт", "Отправить СМС":"Фиристодани SMS", "Добавить занятие":"Иловаи дарс", "Добавить задачу":"Иловаи вазифа", "Изменить":"Таҳрир", "Удалить":"Нест кардан", "Сохранить":"Захира", "Отмена":"Бекор кардан", "Поиск":"Ҷустуҷӯ", "Фильтр":"Филтр", "Показать":"Нишон додан", "Записей":"Сабтҳо", "На странице":"Дар саҳифа", "Действия":"Амалҳо", "Статус":"Ҳолат", "Группа":"Гурӯҳ", "Филиал":"Филиал", "Категория":"Категория", "Остаток":"Бақия", "Название":"Ном", "Телефон":"Телефон", "Дата":"Сана", "Сумма":"Маблағ", "Цена":"Нарх", "Количество":"Миқдор", "Ед. изм.":"Воҳиди ченак", "Артикул":"Рамзи мол", "Кому":"Ба кӣ", "Событие":"Ҳодиса", "Текст СМС":"Матни SMS", "Студент":"Донишҷӯ", "Опекун":"Валӣ", "Активен":"Фаъол", "Активна":"Фаъол", "Неактивен":"Ғайрифаъол", "Новый":"Нав", "Новые":"Нав", "В работе":"Дар иҷро", "Готово":"Иҷро шуд", "Черновик":"Нақша", "Да":"Ҳа", "Нет":"Не", "Все":"Ҳама", "Всего":"Ҳамагӣ", "Нет данных":"Маълумот нест", "Записей не найдено":"Сабт ёфт нашуд", "Выберите":"Интихоб кунед", "Все операции →":"Ҳамаи амалиёт →", "Все задачи →":"Ҳамаи вазифаҳо →"
    }
  };
  Object.assign(dictionaries.en, {
    "Язык интерфейса":"Interface language", "Поступления по месяцам 2026":"Monthly income 2026", "Сумма поступлений, сомони":"Income, somoni", "Студенты по курсам":"Students by course", "Посещаемость по группам за декабрь":"Group attendance in December", "Преподаватель":"Teacher", "Посещаемость":"Attendance", "Прогресс":"Progress", "чел.":"students"
  });
  Object.assign(dictionaries.tg, {
    "Язык интерфейса":"Забони интерфейс", "Поступления по месяцам 2026":"Даромад аз рӯи моҳҳо, 2026", "Сумма поступлений, сомони":"Даромад, сомонӣ", "Студенты по курсам":"Донишҷӯён аз рӯи курс", "Посещаемость по группам за декабрь":"Ҳозиршавии гурӯҳҳо дар моҳи декабр", "Преподаватель":"Омӯзгор", "Посещаемость":"Ҳозиршавӣ", "Прогресс":"Пешрафт", "чел.":"нафар"
  });
  Object.assign(dictionaries.en, {
    "＋ Добавить":"＋ Add", "ФИО":"Full name", "Дата рождения":"Date of birth", "Пол":"Gender", "Опекун":"Guardian", "Телефон опекуна":"Guardian phone", "Дата регистр.":"Registration date", "Регистрировал":"Registered by", "Баланс":"Balance", "Действия":"Actions", "Выпущен":"Graduated", "Заморожен":"Frozen", "Начало":"Start date", "Студентов":"Students", "Курс":"Course", "Уровень":"Level", "Кабинет":"Room", "Тип расчета":"Payment type", "Счет":"Account", "Дебет":"Debit", "Кредит":"Credit", "Баланс после операц.":"Balance after transaction", "Основание":"Description", "Принял":"Accepted by", "Содержимое":"Contents", "Сумма со скидкой":"Discounted total", "Оплачено":"Paid", "Долг":"Debt", "Скидка":"Discount", "ФИО студента":"Student name", "Дата созд.":"Created", "Создал":"Created by", "Дата отправки":"Sent date", "Текст СМС":"SMS text", "Название вопроса":"Question title", "Тип вопроса":"Question type", "Балл":"Score", "Макс. балл":"Maximum score", "Товар":"Product", "Кол-во товаров":"Product quantity", "Срок":"Due date", "Приоритет":"Priority", "Описание":"Description", "Исполнитель":"Assignee", "Средний":"Medium", "Высокий":"High", "Низкий":"Low", "Новые":"New", "Получить отчёт":"Get report", "Войти":"Sign in", "Вход":"Sign in", "Пароль":"Password", "E-mail (логин)":"Email (username)", "Запись добавлена":"Record added", "Изменения сохранены":"Changes saved", "Запись удалена":"Record deleted", "Профиль сохранён":"Profile saved", "Задача добавлена":"Task added", "Задача обновлена":"Task updated", "Добавить:":"Add:", "Изменить:":"Edit:"
  });
  Object.assign(dictionaries.tg, {
    "＋ Добавить":"＋ Илова", "ФИО":"Ному насаб", "Дата рождения":"Санаи таваллуд", "Пол":"Ҷинс", "Телефон опекуна":"Телефони валӣ", "Дата регистр.":"Санаи бақайдгирӣ", "Регистрировал":"Бақайд гирифт", "Баланс":"Бақия", "Действия":"Амалҳо", "Выпущен":"Хатм кардааст", "Заморожен":"Қатъшуда", "Начало":"Оғоз", "Студентов":"Донишҷӯён", "Курс":"Курс", "Уровень":"Сатҳ", "Кабинет":"Синфхона", "Тип расчета":"Навъи пардохт", "Счет":"Ҳисоб", "Дебет":"Дебет", "Кредит":"Кредит", "Баланс после операц.":"Бақия баъди амалиёт", "Основание":"Асос", "Принял":"Қабул кард", "Содержимое":"Мундариҷа", "Сумма со скидкой":"Маблағ бо тахфиф", "Оплачено":"Пардохт шуд", "Долг":"Қарз", "Скидка":"Тахфиф", "ФИО студента":"Ному насаби донишҷӯ", "Дата созд.":"Санаи сохтан", "Создал":"Сохт", "Дата отправки":"Санаи фиристодан", "Текст СМС":"Матни SMS", "Название вопроса":"Номи савол", "Тип вопроса":"Навъи савол", "Балл":"Хол", "Макс. балл":"Холи ҳадди аксар", "Товар":"Мол", "Кол-во товаров":"Миқдори мол", "Срок":"Муҳлат", "Приоритет":"Афзалият", "Описание":"Тавсиф", "Исполнитель":"Иҷрокунанда", "Средний":"Миёна", "Высокий":"Баланд", "Низкий":"Паст", "Новые":"Нав", "Получить отчёт":"Гирифтани ҳисобот", "Войти":"Даромадан", "Вход":"Даромадан", "Пароль":"Рамз", "E-mail (логин)":"E-mail (номи корбар)", "Запись добавлена":"Сабт илова шуд", "Изменения сохранены":"Тағйирот захира шуд", "Запись удалена":"Сабт нест карда шуд", "Профиль сохранён":"Профил захира шуд", "Задача добавлена":"Вазифа илова шуд", "Задача обновлена":"Вазифа нав шуд", "Добавить:":"Илова:", "Изменить:":"Таҳрир:"
  });
  Object.assign(dictionaries.en, {
    "активных":"active", "Групп":"Groups", "Должников":"Debtors", "Общий баланс":"Total balance",
    "Студенты по группам":"Students by group", "Студенты по статусу":"Students by status", "О системе":"About the system",
    "Ilm Omuz — система управления учебным центром: студенты, группы, расписание, платежи, склад и задачи. Версия 1.0.":"Ilm Omuz is a learning-centre management system: students, groups, schedule, payments, inventory and tasks. Version 1.0.",
    "Нет уведомлений":"No notifications", "Нет сообщений":"No messages",
    "Отчёт по платежам":"Payments report", "Отчёт по студентам":"Students report", "Задолженности":"Debts", "Продажи товаров":"Product sales", "Посещаемость групп":"Group attendance", "Остатки на складе":"Stock levels",
    "Поступления и расходы за период с разбивкой по филиалам.":"Income and expenses for the period, by branch.",
    "Список студентов, групп и балансов на текущую дату.":"Students, groups and balances as of today.",
    "Студенты с отрицательным балансом и суммой долга.":"Students with a negative balance and the amount owed.",
    "Реализация товаров, скидки и остаток долга.":"Product sales, discounts and outstanding debt.",
    "Средняя посещаемость по каждой группе за месяц.":"Average monthly attendance for each group.",
    "Количество и стоимость товаров на складе.":"Quantity and value of stock.",
    "Выберите курс":"Select course", "Выберите уровень":"Select level", "Тёмный режим":"Dark mode", "Светлый режим":"Light mode", "Скачать в Excel":"Download as Excel"
  });
  Object.assign(dictionaries.tg, {
    "активных":"фаъол", "Групп":"Гурӯҳҳо", "Должников":"Қарздорон", "Общий баланс":"Бақияи умумӣ",
    "Студенты по группам":"Донишҷӯён аз рӯи гурӯҳ", "Студенты по статусу":"Донишҷӯён аз рӯи ҳолат", "О системе":"Дар бораи система",
    "Ilm Omuz — система управления учебным центром: студенты, группы, расписание, платежи, склад и задачи. Версия 1.0.":"Ilm Omuz — системаи идоракунии маркази таълимӣ: донишҷӯён, гурӯҳҳо, ҷадвал, пардохтҳо, анбор ва вазифаҳо. Версияи 1.0.",
    "Нет уведомлений":"Огоҳинома нест", "Нет сообщений":"Паём нест",
    "Отчёт по платежам":"Ҳисобот оид ба пардохтҳо", "Отчёт по студентам":"Ҳисобот оид ба донишҷӯён", "Задолженности":"Қарзҳо", "Продажи товаров":"Фурӯши мол", "Посещаемость групп":"Ҳозиршавии гурӯҳҳо", "Остатки на складе":"Бақияи анбор",
    "Поступления и расходы за период с разбивкой по филиалам.":"Даромад ва хароҷот барои давра, аз рӯи филиалҳо.",
    "Список студентов, групп и балансов на текущую дату.":"Рӯйхати донишҷӯён, гурӯҳҳо ва бақияҳо то санаи имрӯза.",
    "Студенты с отрицательным балансом и суммой долга.":"Донишҷӯёни дорои бақияи манфӣ ва маблағи қарз.",
    "Реализация товаров, скидки и остаток долга.":"Фурӯши мол, тахфифҳо ва бақияи қарз.",
    "Средняя посещаемость по каждой группе за месяц.":"Ҳозиршавии миёнаи ҳар гурӯҳ дар як моҳ.",
    "Количество и стоимость товаров на складе.":"Миқдор ва арзиши моли анбор.",
    "Выберите курс":"Курсро интихоб кунед", "Выберите уровень":"Сатҳро интихоб кунед", "Тёмный режим":"Ҳолати торик", "Светлый режим":"Ҳолати равшан", "Скачать в Excel":"Боргирӣ ба Excel"
  });
  const originals = new WeakMap();
  let lang = localStorage.getItem("ilmcrm.language") || "ru";
  /* Phrases are replaced only as whole words: "Да" must not change "Давлатова". */
  const phraseCache = {};
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function phrasesFor(code) {
    if (phraseCache[code]) return phraseCache[code];
    const dict = dictionaries[code] || {};
    phraseCache[code] = Object.keys(dict).sort(function (a, b) { return b.length - a.length; }).map(function (source) {
      return { re: new RegExp("(^|[^\\p{L}\\p{N}])" + escapeRe(source) + "(?![\\p{L}\\p{N}])", "gu"), to: dict[source] };
    });
    return phraseCache[code];
  }
  function translate(root) {
    const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      const raw = originals.get(node);
      const key = raw.trim();
      const dict = dictionaries[lang] || {};
      const translated = dict[key];
      const next = translated ? raw.replace(key, translated) : phrasesFor(lang).reduce(function (text, p) {
        return text.replace(p.re, function (m, lead) { return lead + p.to; });
      }, raw);
      if (node.nodeValue !== next) node.nodeValue = next;
    }
    const dict = dictionaries[lang] || {};
    document.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function (el) {
      ["placeholder", "title", "aria-label"].forEach(function (attr) {
        const value = el.getAttribute(attr);
        const storage = "data-ilm-original-" + attr;
        if (value && !el.hasAttribute(storage)) el.setAttribute(storage, value);
        const original = el.getAttribute(storage);
        if (original) el.setAttribute(attr, dict[original] || original);
      });
    });
    document.documentElement.lang = lang;
  }
  document.addEventListener("change", function (event) {
    if (!event.target || event.target.id !== "languageSelect") return;
    lang = event.target.value;
    localStorage.setItem("ilmcrm.language", lang);
    translate(document.body);
  });
  const observer = new MutationObserver(function (records) {
    records.forEach(function (record) {
      if (record.type === "childList") record.addedNodes.forEach(function (node) { if (node.nodeType === 1) translate(node); else if (node.nodeType === 3) translate(node.parentElement || document.body); });
      else if (record.type === "characterData" && !originals.has(record.target)) originals.set(record.target, record.target.nodeValue);
    });
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  document.addEventListener("DOMContentLoaded", function () {
    const select = document.getElementById("languageSelect");
    if (select) select.value = lang;
    translate(document.body);
  });
  translate(document.body);
})();
