/* Демо-данные. Все имена, телефоны и суммы вымышленные. */
(function () {
  const students = [
    ["Азизова Мадина", "12.03.2009", "Ж", "Азизова Гулнора", "09.2017", 850, "g1"],
    ["Ахмедов Рустам", "04.07.2008", "М", "Ахмедов Содик", "09.2017", 420, "g1"],
    ["Бобоева Зарина", "21.11.2009", "Ж", "Бобоева Фотима", "10.2021", -150, "g2"],
    ["Гафоров Далер", "15.01.2008", "М", "Гафорова Саодат", "10.2021", 0, "g2"],
    ["Давлатова Ситора", "30.05.2010", "Ж", "Давлатов Акмал", "09.2022", 1200, "g3"],
    ["Ёров Фирдавс", "08.09.2009", "М", "Ёрова Мавлуда", "09.2022", 300, "g3"],
    ["Зафарова Нигора", "17.02.2011", "Ж", "Зафарова Дилором", "09.2023", 600, "g4"],
    ["Исмоилов Саид", "26.08.2010", "М", "Исмоилова Робия", "09.2023", -80, "g4"],
    ["Каримова Фарзона", "11.04.2009", "Ж", "Каримов Шухрат", "09.2022", 540, "g3"],
    ["Латипов Бехруз", "03.12.2008", "М", "Латипова Зебо", "09.2022", 980, "g1"],
    ["Мирзоев Ислом", "19.06.2011", "М", "Мирзоева Мунира", "09.2023", 150, "g4"],
    ["Назарова Мехрангез", "24.10.2010", "Ж", "Назаров Бахтиёр", "09.2023", 700, "g5"],
    ["Одинаев Парвиз", "07.03.2009", "М", "Одинаева Гулистон", "09.2022", 0, "g5"],
    ["Рахимова Шабнам", "13.07.2008", "Ж", "Рахимова Мехри", "09.2021", 430, "g2"],
    ["Сафаров Темур", "29.09.2010", "М", "Сафарова Нигора", "09.2023", -220, "g6"],
    ["Тошматова Дилноза", "05.02.2009", "Ж", "Тошматов Алишер", "09.2022", 560, "g6"],
    ["Умаров Жасур", "22.05.2011", "М", "Умарова Фарангис", "09.2024", 300, "g6"],
    ["Файзуллоева Сарвиноз", "16.08.2010", "Ж", "Файзуллоев Хусейн", "09.2023", 1500, "g5"],
    ["Холов Амир", "01.11.2009", "М", "Холова Света", "09.2022", 80, "g1"],
    ["Шарифова Манижа", "09.04.2008", "Ж", "Шарифов Фаррух", "09.2021", 650, "g2"],
    ["Эшонова Омина", "27.12.2010", "Ж", "Эшонов Камол", "09.2024", 0, "g7"],
    ["Юсупов Азиз", "14.06.2011", "М", "Юсупова Малика", "09.2024", 240, "g7"],
    ["Якубова Рухшона", "18.10.2009", "Ж", "Якубов Зафар", "09.2024", 760, "g8"],
    ["Абдуллоев Камрон", "06.01.2010", "М", "Абдуллоева Наргис", "09.2024", -40, "g8"]
  ].map(function (s, i) {
    const id = "ST-" + (1001 + i);
    return {
      id: i + 1, code: id, fio: s[0], dob: s[1], phone: "+992 90 000-" + String(i + 1).padStart(2, "0") + "-" + String(10 + i),
      gender: s[2], guardian: s[3], guardianPhone: "+992 93 000-" + String(i + 1).padStart(2, "0") + "-" + String(20 + i),
      status: i % 11 === 0 ? "Выпущен" : (i % 7 === 0 ? "Заморожен" : "Активен"),
      regDate: s[4], registeredBy: ["Иванова Мария", "Каримов Рустам", "Саидова Нилуфар"][i % 3],
      balance: s[5], groupId: s[6]
    };
  });

  const groups = [
    { id: 1, code: "g1", name: "Starter 14:50", course: "Английский", level: "Starter", teacher: "Саидова Нилуфар", status: "Активна", start: "02.09.2025", room: "101" },
    { id: 2, code: "g2", name: "Beginner 16:00", course: "Английский", level: "Beginner", teacher: "Иванова Мария", status: "Активна", start: "02.09.2025", room: "102" },
    { id: 3, code: "g3", name: "Elementary 09:00", course: "Английский", level: "Elementary", teacher: "Саидова Нилуфар", status: "Активна", start: "15.09.2025", room: "103" },
    { id: 4, code: "g4", name: "Pre-Intermediate 17:10", course: "Английский", level: "Pre-Intermediate", teacher: "Каримов Рустам", status: "Активна", start: "01.10.2025", room: "201" },
    { id: 5, code: "g5", name: "Deutsch A1", course: "Немецкий", level: "Beginner", teacher: "Федорова Ольга", status: "Активна", start: "05.10.2025", room: "202" },
    { id: 6, code: "g6", name: "Deutsch A2", course: "Немецкий", level: "Elementary", teacher: "Федорова Ольга", status: "Активна", start: "05.10.2025", room: "202" },
    { id: 7, code: "g7", name: "Русский язык 8:00", course: "Русский", level: "Beginner", teacher: "Петрова Анна", status: "Активна", start: "12.01.2026", room: "104" },
    { id: 8, code: "g8", name: "Intermediate 16:00", course: "Английский", level: "Intermediate", teacher: "Иванова Мария", status: "Набор", start: "01.02.2026", room: "203" }
  ];

  const teachers = ["Саидова Нилуфар", "Иванова Мария", "Каримов Рустам", "Федорова Ольга", "Петрова Анна"];

  const lessonTpl = [
    ["Понедельник", "08:00", "10:00"], ["Вторник", "14:50", "16:20"], ["Среда", "09:00", "10:30"],
    ["Четверг", "16:00", "17:30"], ["Пятница", "17:10", "18:40"], ["Суббота", "10:00", "11:30"]
  ];
  const lessons = [];
  groups.forEach(function (g, gi) {
    ["Понедельник", "Среда", "Пятница"].forEach(function (d, di) {
      const t = lessonTpl[(gi + di) % lessonTpl.length];
      lessons.push({
        id: lessons.length + 1, day: d, time: ["08:00–09:30", "09:40–11:10", "14:50–16:20", "16:30–18:00", "17:10–18:40"][(gi + di * 2) % 5],
        group: g.name, course: g.course, level: g.level, teacher: g.teacher, room: g.room
      });
    });
  });

  const payments = [];
  const payTypes = ["Оплата обучения", "Оплата товаров", "Возврат", "Корректировка"];
  const payStatuses = ["Проведен", "Новый", "Отменен"];
  for (let i = 0; i < 22; i++) {
    const s = students[i % students.length];
    const g = groups.find(function (x) { return x.code === s.groupId; });
    const debit = (i % 3 === 0) ? 0 : 350 + (i % 5) * 50;
    const credit = (i % 3 === 0) ? 200 + (i % 4) * 50 : 0;
    payments.push({
      id: i + 1, date: String(1 + (i % 28)).padStart(2, "0") + ".12.2026", group: g ? g.name : "",
      fio: s.fio, type: payTypes[i % payTypes.length], account: i % 2 ? "Наличные" : "Карта",
      debit: debit, credit: credit, balance: s.balance, status: payStatuses[i % 3],
      branch: ["Центральный", "Северный", "Западный"][i % 3],
      basis: i % 2 ? "Квитанция №" + (300 + i) : "Тариф «Базовый»", acceptedBy: ["Иванова Мария", "Каримов Рустам"][i % 2]
    });
  }

  const smsStatuses = ["Доставлен", "Отправлен", "В ожидании отправки", "Ошибка при отправке", "Принят SMS-центром"];
  const smsEvents = ["При оплате", "Задолженность", "После начисления", "День рождение ученика", "Расписание", "Произвольная рассылка"];
  const smsTexts = [
    "Уважаемый(ая) {ФИО}, ваш баланс пополнен. Спасибо!",
    "Напоминаем: у вас есть задолженность по оплате обучения.",
    "Занятие перенесено. Подробности у администратора.",
    "Поздравляем с днём рождения! Желаем успехов в учёбе.",
    "Ваш логин и пароль для входа в личный кабинет отправлены."
  ];
  const sms = [];
  for (let i = 0; i < 16; i++) {
    const s = students[(i * 3) % students.length];
    const g = groups.find(function (x) { return x.code === s.groupId; });
    sms.push({
      id: i + 1, group: g ? g.name : "", target: i % 2 ? "Студент" : "Опекун", fio: s.fio,
      phone: i % 2 ? "+992 90 000-" + String((i % 24) + 1).padStart(2, "0") + "-" + String(10 + (i % 24)) : "+992 93 000-" + String((i % 24) + 1).padStart(2, "0") + "-" + String(20 + (i % 24)),
      text: smsTexts[i % smsTexts.length], created: String(1 + (i % 15)).padStart(2, "0") + ".12.2026 " + String(9 + (i % 9)).padStart(2, "0") + ":" + String((i * 7) % 60).padStart(2, "0"),
      createdBy: ["Иванова Мария", "Каримов Рустам"][i % 2],
      sentDate: i % 5 === 3 ? "—" : String(2 + (i % 15)).padStart(2, "0") + ".12.2026 " + String(9 + (i % 9)).padStart(2, "0") + ":" + String((i * 7 + 1) % 60).padStart(2, "0"),
      alpha: "TAHSIL", event: smsEvents[i % smsEvents.length], status: smsStatuses[i % smsStatuses.length]
    });
  }

  const tasks = [
    { id: 1, title: "Позвонить родителям должников", desc: "Список из 8 студентов с отрицательным балансом.", who: "Каримов Рустам", due: "17.12.2026", priority: "Высокий", status: "Новые" },
    { id: 2, title: "Обновить прайс-лист на учебники", desc: "Новые цены с 1 января.", who: "Иванова Мария", due: "20.12.2026", priority: "Средний", status: "Новые" },
    { id: 3, title: "Составить расписание на январь", desc: "Учесть праздники и новые группы.", who: "Саидова Нилуфар", due: "25.12.2026", priority: "Высокий", status: "В работе" },
    { id: 4, title: "Проверить банк вопросов", desc: "Добавить 20 вопросов по уровню Beginner.", who: "Петрова Анна", due: "22.12.2026", priority: "Низкий", status: "В работе" },
    { id: 5, title: "Инвентаризация склада", desc: "Сверить остатки канцтоваров.", who: "Федорова Ольга", due: "28.12.2026", priority: "Средний", status: "В работе" },
    { id: 6, title: "Настроить шаблон СМС при оплате", desc: "Добавить переменную {Баланс}.", who: "Каримов Рустам", due: "15.12.2026", priority: "Средний", status: "Готово" },
    { id: 7, title: "Подготовить отчёт за декабрь", desc: "Отчёт по платежам и посещаемости.", who: "Иванова Мария", due: "31.12.2026", priority: "Высокий", status: "Новые" },
    { id: 8, title: "Открыть набор в группу Intermediate", desc: "Разместить объявление.", who: "Каримов Рустам", due: "18.12.2026", priority: "Низкий", status: "Готово" }
  ];

  const subjects = [
    { id: 1, name: "Grammar Basics", course: "Английский", level: "Starter", maxScore: 20 },
    { id: 2, name: "Reading & Vocabulary", course: "Английский", level: "Beginner", maxScore: 30 },
    { id: 3, name: "Listening Practice", course: "Английский", level: "Elementary", maxScore: 25 },
    { id: 4, name: "Grammatik A1", course: "Немецкий", level: "Beginner", maxScore: 20 },
    { id: 5, name: "Лексика и чтение", course: "Русский", level: "Beginner", maxScore: 20 },
    { id: 6, name: "Speaking Club", course: "Английский", level: "Intermediate", maxScore: 40 }
  ];
  const qTypes = ["Один правильный ответ", "Истина/ложь", "Несколько правильных ответов", "Прямой ввод", "Эссе (произвольный ответ)", "На сопоставление"];
  const questions = [];
  for (let i = 0; i < 14; i++) {
    const sub = subjects[i % subjects.length];
    questions.push({
      id: i + 1, course: sub.course, level: sub.level, subject: sub.name,
      type: qTypes[i % qTypes.length], name: ["Выберите правильный вариант", "Translate the word", "True or false", "Вставьте пропущенное слово", "Опишите картинку", "Сопоставьте пары"][i % 6] + " #" + (i + 1),
      score: [5, 10, 2, 5, 10, 8][i % 6], status: i % 5 === 4 ? "Черновик" : "Активен"
    });
  }

  const categories = [
    { id: 1, name: "Книги", status: "Активна", addedBy: "Иванова Мария", addedDate: "01.09.2025", editedBy: "—", editedDate: "—" },
    { id: 2, name: "Канцтовары", status: "Активна", addedBy: "Каримов Рустам", addedDate: "01.09.2025", editedBy: "Иванова Мария", editedDate: "10.01.2026" },
    { id: 3, name: "Аксессуары", status: "Активна", addedBy: "Иванова Мария", addedDate: "15.10.2025", editedBy: "—", editedDate: "—" },
    { id: 4, name: "Архив", status: "Неактивна", addedBy: "Каримов Рустам", addedDate: "01.09.2025", editedBy: "—", editedDate: "—" }
  ];
  const products = [
    { id: 1, name: "Учебник English File Starter", desc: "Student's book, 4-е издание", unit: "шт", sku: "BK-001", category: "Книги", status: "Активен", qty: 34, price: 120 },
    { id: 2, name: "Учебник English File Beginner", desc: "Student's book, 4-е издание", unit: "шт", sku: "BK-002", category: "Книги", status: "Активен", qty: 28, price: 130 },
    { id: 3, name: "Рабочая тетрадь Starter", desc: "Workbook", unit: "шт", sku: "BK-003", category: "Книги", status: "Активен", qty: 12, price: 80 },
    { id: 4, name: "Учебник Deutsch A1", desc: "Menschen, Kursbuch", unit: "шт", sku: "BK-004", category: "Книги", status: "Активен", qty: 15, price: 140 },
    { id: 5, name: "Тетрадь 48 листов", desc: "Клетка, твёрдая обложка", unit: "шт", sku: "ST-001", category: "Канцтовары", status: "Активен", qty: 120, price: 8 },
    { id: 6, name: "Ручка шариковая синяя", desc: "0.7 мм", unit: "шт", sku: "ST-002", category: "Канцтовары", status: "Активен", qty: 200, price: 3 },
    { id: 7, name: "Бейдж для студента", desc: "С зажимом", unit: "шт", sku: "AC-001", category: "Аксессуары", status: "Активен", qty: 45, price: 15 },
    { id: 8, name: "Файл-вкладыш A4", desc: "Упаковка 100 шт", unit: "упак", sku: "ST-003", category: "Канцтовары", status: "Активен", qty: 7, price: 25 },
    { id: 9, name: "Словарь англо-русский", desc: "Карманный формат", unit: "шт", sku: "BK-005", category: "Книги", status: "Неактивен", qty: 4, price: 60 },
    { id: 10, name: "Пакет фирменный", desc: "Бумажный, с логотипом", unit: "шт", sku: "AC-002", category: "Аксессуары", status: "Активен", qty: 60, price: 5 }
  ];
  const orders = [];
  const orderStatuses = ["Новый", "Проведен", "Отменен"];
  for (let i = 0; i < 12; i++) {
    const s = students[(i * 2) % students.length];
    const g = groups.find(function (x) { return x.code === s.groupId; });
    const p1 = products[i % products.length], p2 = products[(i + 4) % products.length];
    const sum = p1.price * (1 + i % 3) + p2.price;
    const disc = i % 4 === 0 ? Math.round(sum * 0.1) : 0;
    const paid = i % 3 === 1 ? 0 : sum - disc - (i % 2 ? 20 : 0);
    const total = sum - disc;
    orders.push({
      id: i + 1, fio: s.fio, group: g ? g.name : "", date: String(1 + (i * 2) % 28).padStart(2, "0") + ".12.2026",
      content: p1.name + " ×" + (1 + i % 3) + ", " + p2.name + " ×1", sum: sum, discount: disc, total: total,
      paid: Math.max(0, paid), debt: Math.max(0, total - paid), status: orderStatuses[i % 3], soldBy: ["Иванова Мария", "Каримов Рустам"][i % 2],
      branch: ["Центральный", "Северный", "Западный"][i % 3]
    });
  }
  const nakladnie = [];
  for (let i = 0; i < 7; i++) {
    nakladnie.push({
      id: i + 1, number: "ПН-" + String(100 + i), branch: ["Центральный", "Северный", "Западный"][i % 3],
      count: 3 + (i % 5) * 2, sum: 1200 + i * 350 + (i % 3) * 200, acceptedBy: ["Иванова Мария", "Федорова Ольга"][i % 2],
      date: String(3 + i * 3).padStart(2, "0") + ".12.2026", createdBy: ["Каримов Рустам", "Иванова Мария"][i % 2],
      status: i % 3 === 2 ? "Новый" : "Проведен"
    });
  }
  const pricelists = [
    { id: 1, branch: "Центральный", name: "Основной прайс-лист 2026", count: 8, status: "Активен", addedBy: "Иванова Мария", addedDate: "01.01.2026" },
    { id: 2, branch: "Северный", name: "Филиал Северный — розница", count: 6, status: "Активен", addedBy: "Каримов Рустам", addedDate: "15.01.2026" },
    { id: 3, branch: "Западный", name: "Филиал Западный — розница", count: 5, status: "Черновик", addedBy: "Иванова Мария", addedDate: "20.02.2026" }
  ];
  const branches = [
    { id: 1, name: "Центральный", status: "Активен", director: "Иванова Мария", address: "ул. Учебная, 12", city: "Душанбе", alpha: "CENTR", addedDate: "01.09.2025", addedBy: "Иванова Мария" },
    { id: 2, name: "Северный", status: "Активен", director: "Каримов Рустам", address: "пр. Знаний, 45", city: "Душанбе", alpha: "SEVER", addedDate: "10.09.2025", addedBy: "Иванова Мария" },
    { id: 3, name: "Западный", status: "Активен", director: "Саидова Нилуфар", address: "ул. Школьная, 7", city: "Худжанд", alpha: "ZAPAD", addedDate: "01.11.2025", addedBy: "Каримов Рустам" }
  ];
  const courses = [
    { id: 1, name: "Английский", levels: "Starter, Beginner, Elementary, Pre-Intermediate, Intermediate, Upper-Intermediate" },
    { id: 2, name: "Немецкий", levels: "Beginner, Elementary, Intermediate" },
    { id: 3, name: "Русский", levels: "Beginner, Elementary" }
  ];
  const articles = [
    { id: 1, name: "Оплата обучения", status: "Активна" },
    { id: 2, name: "Оплата товаров", status: "Активна" },
    { id: 3, name: "Аренда помещения", status: "Активна" },
    { id: 4, name: "Заработная плата", status: "Активна" },
    { id: 5, name: "Канцтовары", status: "Активна" },
    { id: 6, name: "Прочие расходы", status: "Активна" }
  ];
  const usersList = [
    { id: 1, fio: "Иванова Мария Петровна", login: "admin", email: "admin@example.com", role: "Директор" },
    { id: 2, fio: "Каримов Рустам Шавкатович", login: "manager", email: "manager@example.com", role: "Менеджер" },
    { id: 3, fio: "Саидова Нилуфар Алиевна", login: "teacher1", email: "teacher1@example.com", role: "Преподаватель" },
    { id: 4, fio: "Федорова Ольга Ивановна", login: "teacher2", email: "teacher2@example.com", role: "Преподаватель" },
    { id: 5, fio: "Петрова Анна Сергеевна", login: "teacher3", email: "teacher3@example.com", role: "Преподаватель" },
    { id: 6, fio: "Мирзоев Джамшед", login: "cashier", email: "cashier@example.com", role: "Кассир" }
  ];
  const tariffs = [
    { id: 1, name: "Базовый месячный", type: "Ежемесячно первого числа", amount: 450, account: "Оплата обучения", startDate: "Да", skipExcused: "Нет", note: "8 занятий в месяц" },
    { id: 2, name: "Интенсив 3 раза в неделю", type: "Ежемесячно первого числа", amount: 650, account: "Оплата обучения", startDate: "Да", skipExcused: "Нет", note: "12 занятий в месяц" },
    { id: 3, name: "Годовой со скидкой", type: "Ежегодно в указанный день", amount: 4800, account: "Оплата обучения", startDate: "Нет", skipExcused: "Да", note: "Оплата за год, скидка 10%" },
    { id: 4, name: "Пробный урок", type: "Фиксированная разовая", amount: 50, account: "Оплата обучения", startDate: "Нет", skipExcused: "Нет", note: "Одно занятие" },
    { id: 5, name: "Абонемент 8 занятий", type: "По абонементу", amount: 400, account: "Оплата обучения", startDate: "Да", skipExcused: "Да", note: "Действует 60 дней" }
  ];
  const ballTypes = [
    { id: 1, name: "Пятибалльная", short: "5-балл", from: 1, to: 5, step: 1, exam: "Да", nb: "2", nbValid: "Нет", noScore: "Нет", attendance: "Нет" },
    { id: 2, name: "Стоибалльная", short: "100-балл", from: 0, to: 100, step: 1, exam: "Да", nb: "0", nbValid: "Нет", noScore: "Нет", attendance: "Нет" },
    { id: 3, name: "Зачёт / Незачёт", short: "Зачёт", from: 0, to: 1, step: 1, exam: "Нет", nb: "0", nbValid: "Нет", noScore: "Да", attendance: "Да" }
  ];
  const levels = [
    { id: 1, short: "Starter", name: "Starter (начальный)" },
    { id: 2, short: "Beginner", name: "Beginner" },
    { id: 3, short: "Elementary", name: "Elementary" },
    { id: 4, short: "Pre-Int", name: "Pre-Intermediate" },
    { id: 5, short: "Int", name: "Intermediate" },
    { id: 6, short: "Upper-Int", name: "Upper-Intermediate" }
  ];
  const journalTemplates = [
    { id: 1, name: "Стандартный журнал", ratings: 10, formula: "Средний балл × 10" },
    { id: 2, name: "Журнал с экзаменом", ratings: 12, formula: "(Средний × 8) + Экзамен" },
    { id: 3, name: "Журнал посещаемости", ratings: 6, formula: "Посещения / Всего × 100" }
  ];
  const smsTemplates = [
    { id: 1, name: "Оплата получена", event: "При оплате", auto: "Да", translit: "Нет", scheduled: "Нет", time: "—", text: "Спасибо! Платёж на сумму {Сумма} принят. Баланс: {Баланс}.", status: "Активен" },
    { id: 2, name: "Задолженность", event: "После начисления (остаток < 0)", auto: "Да", translit: "Нет", scheduled: "Нет", time: "—", text: "Уважаемый(ая) {ФИО}, ваш баланс отрицательный: {Баланс}. Просим оплатить.", status: "Активен" },
    { id: 3, name: "День рождения студента", event: "День рождение ученика", auto: "Да", translit: "Нет", scheduled: "Да", time: "10:00", text: "Поздравляем с днём рождения! Желаем успехов!", status: "Активен" },
    { id: 4, name: "День рождения опекуна", event: "День рождение опекуна", auto: "Нет", translit: "Нет", scheduled: "Да", time: "10:00", text: "Поздравляем вас с днём рождения!", status: "Неактивен" },
    { id: 5, name: "Логин и пароль", event: "Отправка логина и пароля", auto: "Да", translit: "Нет", scheduled: "Нет", time: "—", text: "Ваш логин: {Логин}, пароль: {Пароль}.", status: "Активен" },
    { id: 6, name: "Оценки в журнале", event: "При добавлении оценок", auto: "Да", translit: "Нет", scheduled: "Нет", time: "—", text: "Новая оценка: {Оценка} по предмету {Предмет}.", status: "Активен" }
  ];
  const printTemplates = [
    { id: 1, name: "Квитанция об оплате", kind: "Квитанция платежа", status: "Активен", addedBy: "Иванова Мария", addedDate: "01.09.2025" },
    { id: 2, name: "Договор на обучение", kind: "Договор", status: "Активен", addedBy: "Каримов Рустам", addedDate: "12.09.2025" },
    { id: 3, name: "Справка об обучении", kind: "Справка", status: "Черновик", addedBy: "Иванова Мария", addedDate: "01.02.2026" }
  ];

  const notifications = [
    { title: "Новая заявка на обучение", time: "5 минут назад", text: "Каримов Рустам добавил потенциального студента.", unread: true },
    { title: "Оплата от студента", time: "22 минуты назад", text: "Поступил платёж 650 сомони.", unread: true },
    { title: "Отрицательный баланс", time: "1 час назад", text: "У 3 студентов баланс ниже нуля.", unread: true },
    { title: "Отчёт готов", time: "2 часа назад", text: "Отчёт по платежам за ноябрь сформирован.", unread: false },
    { title: "Низкий остаток товара", time: "3 часа назад", text: "«Словарь англо-русский» — 4 шт.", unread: false }
  ];
  const messages = [
    { from: "Каримов Рустам", subject: "График на следующую неделю", time: "10:42", text: "Проверьте, пожалуйста, изменения в расписании." },
    { from: "Саидова Нилуфар", subject: "Замена занятия", time: "09:15", text: "В четверг занятие переносится на пятницу." },
    { from: "Федорова Ольга", subject: "Учебники A2", time: "вчера", text: "Нужно заказать ещё 10 учебников." },
    { from: "Петрова Анна", subject: "Банк вопросов", time: "вчера", text: "Добавила вопросы для уровня Beginner." }
  ];

  window.DB = {
    students: students, groups: groups, lessons: lessons, payments: payments, cashOperations: [], sms: sms, tasks: tasks,
    subjects: subjects, questions: questions, categories: categories, products: products, orders: orders,
    nakladnie: nakladnie, pricelists: pricelists, branches: branches, courses: courses, articles: articles,
    users: usersList, tariffs: tariffs, ballTypes: ballTypes, levels: levels, journalTemplates: journalTemplates,
    smsTemplates: smsTemplates, printTemplates: printTemplates, notifications: notifications, messages: messages,
    teachers: teachers
  };
})();
