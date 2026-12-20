(function () {
  "use strict";
  const DB = window.DB;

  /* ------------ Backend (Supabase) ------------ */
  const CFG = window.ILM_CONFIG || {};
  const SB = (CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase) ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
  const TABLES = ["students", "groups", "lessons", "payments", "cashOperations", "sms", "tasks", "taskBoards", "subjects", "questions", "categories", "products", "orders", "nakladnie", "pricelists", "branches", "courses", "articles", "users", "tariffs", "ballTypes", "levels", "journalTemplates", "smsTemplates", "printTemplates"];
  const LOCAL_BOARDS_KEY = "ilmcrm.taskBoards";
  function loadLocalBoards() {
    try { return JSON.parse(localStorage.getItem(LOCAL_BOARDS_KEY) || "[]"); } catch (e) { return []; }
  }
  if (!DB.taskBoards) DB.taskBoards = SB ? [] : loadLocalBoards();
  const TABLE_OF = { pricelist: "pricelists" };
  function tableOf(key) { return TABLE_OF[key] || key; }
  function cleanRow(o) {
    const r = Object.assign({}, o);
    delete r.id; delete r.created_at;
    Object.keys(r).forEach(function (k) { if (r[k] === undefined) delete r[k]; });
    return r;
  }
  async function loadAll() {
    if (!SB) return;
    const res = await Promise.all(TABLES.map(function (t) { return SB.from(t).select("*").order("id", { ascending: true }); }));
    res.forEach(function (r, i) {
      if (r.error) { console.error("Загрузка «" + TABLES[i] + "»:", r.error.message || r.error); DB[TABLES[i]] = []; return; }
      DB[TABLES[i]] = r.data || [];
    });
    await migrateLocalBoards();
  }
  /* Доски, созданные раньше только в этом браузере, переносятся в базу один раз. */
  async function migrateLocalBoards() {
    const local = loadLocalBoards();
    if (!local.length) return;
    for (const b of local) {
      if (!b || !b.name || DB.taskBoards.some(function (x) { return x.name === b.name; })) continue;
      try { await dbInsert("taskBoards", { name: b.name, active: b.active !== false }); }
      catch (e) { console.error("Board migration:", e); return; }
    }
    localStorage.removeItem(LOCAL_BOARDS_KEY);
  }
  async function dbInsert(t, row) {
    if (!SB) {
      row.id = Math.max(0, ...DB[t].map(function (x) { return x.id; })) + 1;
      DB[t].push(row);
      return row;
    }
    const res = await SB.from(t).insert(cleanRow(row)).select().single();
    if (res.error) throw res.error;
    DB[t].push(res.data);
    return res.data;
  }
  async function dbUpdate(t, id, patch) {
    if (!SB) return;
    const res = await SB.from(t).update(cleanRow(patch)).eq("id", id);
    if (res.error) throw res.error;
  }
  async function dbDelete(t, id) {
    if (!SB) return;
    const res = await SB.from(t).delete().eq("id", id);
    if (res.error) throw res.error;
  }
  async function sendSmsViaGateway(row) {
    const res = await SB.functions.invoke(CFG.smsFunction || "send-sms", { body: { to: row.phone, text: row.text } });
    if (res.error) throw res.error;
    if (!res.data || !res.data.ok) throw new Error((res.data && res.data.error) || "Ошибка SMS-шлюза");
  }
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function money(n) { n = Number(n) || 0; return n.toLocaleString("ru-RU") + " с."; }
  function pad(n) { return String(n).padStart(2, "0"); }
  function today() { const d = new Date(); return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); }
  function nowTime() { const d = new Date(); return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }

  function printPaymentReceipt(row) {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    const labels = [
      ["\u0427\u0435\u043a \u043e\u0431\u044a\u0435\u043c\u0430", row.id],
      ["\u0414\u0430\u0442\u0430", row.date],
      ["\u0421\u0442\u0443\u0434\u0435\u043d\u0442", row.fio],
      ["\u041e\u043f\u0435\u0440\u0430\u0446\u0438\u044f", row.type],
      ["\u0421\u0447\u0435\u0442", row.account],
      ["\u041f\u0440\u0438\u0445\u043e\u0434", row.debit],
      ["\u0420\u0430\u0441\u0445\u043e\u0434", row.credit],
      ["\u0411\u0430\u043b\u0430\u043d\u0441", row.balance],
      ["\u0421\u0442\u0430\u0442\u0443\u0441", row.status],
      ["\u0424\u0438\u043b\u0438\u0430\u043b", row.branch],
      ["\u041f\u0440\u0438\u043d\u044f\u043b", row.acceptedBy],
      ["\u041e\u0441\u043d\u043e\u0432\u0430\u043d\u0438\u0435", row.basis]
    ].filter(function (item) { return item[1] !== undefined && item[1] !== null && item[1] !== ""; });
    doc.open();
    doc.write("<!doctype html><html><head><meta charset='utf-8'><title>Receipt</title><style>body{font:14px Arial,sans-serif;color:#111;margin:24px}h1{font-size:20px;text-align:center}table{width:100%;border-collapse:collapse}td{padding:7px 4px;border-bottom:1px solid #ddd}td:first-child{color:#555;width:45%}@media print{body{margin:8mm}}</style></head><body><h1>\u041a\u0432\u0438\u0442\u0430\u043d\u0446\u0438\u044f</h1><table>" +
      labels.map(function (item) { return "<tr><td>" + esc(item[0]) + "</td><td>" + esc(item[1]) + "</td></tr>"; }).join("") +
      "</table></body></html>");
    doc.close();
    frame.onload = function () {
      setTimeout(function () {
        try { frame.contentWindow.focus(); frame.contentWindow.print(); }
        finally { setTimeout(function () { frame.remove(); }, 1000); }
      }, 100);
    };
  }

  let state = { section: "home", filters: {}, query: "", page: 0, pageLength: 30, sort: null, user: { first: "Мария", last: "Иванова", sur: "Петровна", gender: "Ж", email: "admin@example.com", phone: "+992 90 000-00-00", login: "admin", role: "Директор" } };

  /* ------------ Status badges ------------ */
  const ST_CLASS = {
    "Активен": "st-green", "Активна": "st-green", "Проведен": "st-green", "Доставлен": "st-green", "Готово": "st-green", "Отправлен": "st-green",
    "Новый": "st-blue", "В работе": "st-blue", "Набор": "st-blue", "Принят SMS-центром": "st-blue", "Запланировано": "st-blue",
    "В ожидании отправки": "st-amber", "В пути": "st-amber", "Черновик": "st-amber",
    "Ошибка при отправке": "st-red", "Ошибка": "st-red", "Отменен": "st-red", "Не доставлен": "st-red",
    "Неактивен": "st-gray", "Неактивна": "st-gray", "Выпущен": "st-gray", "Заморожен": "st-gray"
  };
  function paymentEffect(r) {
    return r && r.status === "\u041f\u0440\u043e\u0432\u0435\u0434\u0435\u043d" ? (Number(r.debit) || 0) - (Number(r.credit) || 0) : 0;
  }
  async function adjustStudentBalance(fio, delta) {
    const s = DB.students.find(function (x) { return x.fio === fio; });
    if (!s) return null;
    const next = (Number(s.balance) || 0) + delta;
    if (delta) {
      await dbUpdate("students", s.id, { balance: next });
      s.balance = next;
    }
    return next;
  }
  function stBadge(v) { return '<span class="badge-st ' + (ST_CLASS[v] || "st-gray") + '">' + esc(v) + "</span>"; }

  /* ------------ Section schema ------------ */
  const groupOpts = function () { return DB.groups.map(function (g) { return g.name; }); };
  const courseOpts = function () { return DB.courses.map(function (c) { return c.name; }); };
  const levelOpts = function () { return DB.levels.map(function (l) { return l.short; }); };
  const catOpts = function () { return DB.categories.map(function (c) { return c.name; }); };
  const branchOpts = function () { return DB.branches.map(function (b) { return b.name; }); };
  const qTypeOpts = ["Один правильный ответ", "Истина/ложь", "Несколько правильных ответов", "Прямой ввод", "Эссе (произвольный ответ)", "На сопоставление"];
  const smsEventOpts = ["При оплате", "После начисления (остаток < 0)", "День рождение ученика", "День рождение опекуна", "Отправка логина и пароля", "При добавлении оценок", "Произвольная рассылка"];
  const tariffTypeOpts = ["Ежемесячно первого числа", "Ежегодно в указанный день", "Фиксированная разовая", "Ежемесячно (по дате начала)", "По абонементу"];

  const SECTIONS = {
    students: {
      title: "Студенты", icon: "👥", rows: function () { return DB.students; },
      cols: [
        { k: "code", l: "ID" }, { k: "fio", l: "\u0424\u0418\u041e" }, { k: "dob", l: "\u0414\u0430\u0442\u0430 \u0440\u043e\u0436\u0434\u0435\u043d\u0438\u044f" }, { k: "phone", l: "\u0422\u0435\u043b\u0435\u0444\u043e\u043d" }, { k: "balance", l: "\u0411\u0430\u043b\u0430\u043d\u0441", type: "money" }
      ],
      filters: [{ k: "status", l: "\u0421\u0442\u0430\u0442\u0443\u0441" }, { k: "registeredBy", l: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043e\u0432\u0430\u043b" }], dateRange: true,
      form: [
        { k: "fio", l: "ФИО", req: 1 }, { k: "dob", l: "Дата рождения", type: "date" },
        { k: "phone", l: "Телефон" }, { k: "gender", l: "Пол", type: "select", opts: ["М", "Ж"] },
        { k: "guardian", l: "Опекун" }, { k: "guardianPhone", l: "Телефон опекуна" },
        { k: "groupId", l: "Группа", type: "select", opts: function () { return DB.groups.map(function (g) { return [g.code, g.name]; }); } },
        { k: "status", l: "Статус", type: "select", opts: ["Активен", "Заморожен", "Выпущен"] },
        { k: "balance", l: "Баланс", type: "number" }
      ],
      defaults: function (n) { return { code: "ST-" + (1000 + n), regDate: today(), registeredBy: state.user.last + " " + state.user.first }; }
    },
    groups: {
      title: "Группы", icon: "📚", rows: function () { return DB.groups; },
      requireFilter: "course",
      cols: [
        { k: "name", l: "Название" }, { k: "course", l: "Курс" }, { k: "level", l: "Уровень" }, { k: "teacher", l: "Преподаватель" },
        { k: "cnt", l: "Студентов", type: "num", calc: function (r) { return DB.students.filter(function (s) { return s.groupId === r.code; }).length; } },
        { k: "room", l: "Кабинет" }, { k: "start", l: "Начало" }, { k: "status", l: "Статус", type: "status" }
      ],
      filters: [{ k: "course", l: "Выберите курс", opts: courseOpts }, { k: "status", l: "Статус" }],
      form: [
        { k: "name", l: "Название", req: 1 }, { k: "course", l: "Курс", type: "select", opts: courseOpts },
        { k: "level", l: "Уровень", type: "select", opts: levelOpts },
        { k: "teacher", l: "Преподаватель", type: "select", opts: function () { return DB.teachers; } },
        { k: "room", l: "Кабинет" }, { k: "start", l: "Дата начала", type: "date" },
        { k: "status", l: "Статус", type: "select", opts: ["Активна", "Набор", "Завершена"] }
      ],
      defaults: function (n) { return { code: "g" + n, start: today() }; }
    },
    payments: {
      title: "Финансовые операции", icon: "💳", rows: function () { return DB.payments; },
      cols: [
        { k: "group", l: "Группа/Класс" }, { k: "date", l: "Дата" }, { k: "fio", l: "ФИО" }, { k: "type", l: "Тип расчета" },
        { k: "account", l: "Счет" }, { k: "debit", l: "Дебет", type: "sum" }, { k: "credit", l: "Кредит", type: "sum" },
        { k: "balance", l: "Баланс после операц.", type: "money" }, { k: "status", l: "Статус", type: "status" },
        { k: "branch", l: "Филиал" }, { k: "basis", l: "Основание" }, { k: "acceptedBy", l: "Принял" }
      ],
      filters: [], noSearch: true, allOperations: true, addLabel: "\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u043f\u043b\u0430\u0442\u0435\u0436",
      form: [
        { k: "fio", l: "Студент (ФИО)", type: "select", opts: function () { return DB.students.map(function (s) { return s.fio; }); } },
        { k: "type", l: "Тип расчета", type: "select", opts: ["Оплата обучения", "Оплата товаров", "Возврат", "Корректировка"] },
        { k: "account", l: "Счет", type: "select", opts: ["Наличные", "Карта", "Перечисление"] },
        { k: "debit", l: "Дебет (приход)", type: "number" }, { k: "credit", l: "Кредит (расход)", type: "number" },
        { k: "branch", l: "Филиал", type: "select", opts: branchOpts },
        { k: "basis", l: "Основание" }, { k: "status", l: "Статус", type: "select", opts: ["Проведен", "Новый", "Отменен"] }
      ],
      defaults: function () { return { date: today(), group: "", balance: 0, acceptedBy: state.user.last + " " + state.user.first }; },
      beforeSave: function (row) {
        row.debit = Number(row.debit) || 0;
        row.credit = Number(row.credit) || 0;
        const s = DB.students.find(function (x) { return x.fio === row.fio; });
        const g = s ? DB.groups.find(function (x) { return x.code === s.groupId; }) : null;
        row.group = g ? g.name : "";
      },
      /* Проведённый платёж меняет баланс студента: дебет (приход) увеличивает, кредит (расход) уменьшает. */
      afterSave: async function (row, before) {
        const sameStudent = before && before.fio === row.fio;
        if (before && !sameStudent && paymentEffect(before)) await adjustStudentBalance(before.fio, -paymentEffect(before));
        const delta = paymentEffect(row) - (sameStudent ? paymentEffect(before) : 0);
        const bal = await adjustStudentBalance(row.fio, delta);
        if (bal !== null && (!before || delta !== 0)) {
          await dbUpdate("payments", row.id, { balance: bal });
          row.balance = bal;
        }
      },
      afterDelete: async function (row) {
        if (paymentEffect(row)) await adjustStudentBalance(row.fio, -paymentEffect(row));
      }
    },
    cashOperations: {
      title: "\u041f\u0440\u0438\u0445\u043e\u0434\u044b \u0438 \u0440\u0430\u0441\u0445\u043e\u0434\u044b", icon: "", rows: function () { return DB.cashOperations; },
      cols: [
        { k: "opType", l: "\u0422\u0438\u043f \u043e\u043f\u0435\u0440\u0430\u0446\u0438\u0438" }, { k: "date", l: "\u0414\u0430\u0442\u0430" },
        { k: "calcType", l: "\u0422\u0438\u043f \u0440\u0430\u0441\u0447\u0435\u0442\u0430" }, { k: "article", l: "\u0421\u0442\u0430\u0442\u044c\u044f" },
        { k: "debit", l: "\u0414\u0435\u0431\u0435\u0442", type: "sum" }, { k: "credit", l: "\u041a\u0440\u0435\u0434\u0438\u0442", type: "sum" },
        { k: "balance", l: "\u0411\u0430\u043b\u0430\u043d\u0441 \u043f\u043e\u0441\u043b\u0435 \u043e\u043f\u0435\u0440\u0430\u0446.", type: "money" },
        { k: "status", l: "\u0421\u0442\u0430\u0442\u0443\u0441", type: "status" }, { k: "branch", l: "\u0424\u0438\u043b\u0438\u0430\u043b" },
        { k: "basis", l: "\u041e\u0441\u043d\u043e\u0432\u0430\u043d\u0438\u0435" }, { k: "through", l: "\u0427\u0435\u0440\u0435\u0437 \u043a\u043e\u0433\u043e" },
        { k: "createdBy", l: "\u0421\u043e\u0437\u0434\u0430\u043b \u043f\u043b\u0430\u0442\u0435\u0436" }
      ],
      filters: [
        { k: "branch", l: "\u0424\u0438\u043b\u0438\u0430\u043b", opts: branchOpts },
        { k: "opType", l: "\u0422\u0438\u043f \u043e\u043f\u0435\u0440\u0430\u0446\u0438\u0438" },
        { k: "through", l: "\u0427\u0435\u0440\u0435\u0437 \u043a\u043e\u0433\u043e" },
        { k: "status", l: "\u0421\u0442\u0430\u0442\u0443\u0441" },
        { k: "article", l: "\u0421\u0442\u0430\u0442\u044c\u044f" }
      ],
      form: [
        { k: "opType", l: "\u0422\u0438\u043f \u043e\u043f\u0435\u0440\u0430\u0446\u0438\u0438", type: "select", req: 1, opts: ["\u041f\u0440\u0438\u0445\u043e\u0434", "\u0420\u0430\u0441\u0445\u043e\u0434"] },
        { k: "through", l: "\u0427\u0435\u0440\u0435\u0437 \u043a\u043e\u0433\u043e", type: "select", opts: function () { return DB.users.map(function (u) { return u.fio; }); } },
        { k: "article", l: "\u0421\u0442\u0430\u0442\u044c\u044f", type: "select", opts: function () { return DB.articles.map(function (a) { return a.name; }); } },
        { k: "amount", l: "\u0421\u0443\u043c\u043c\u0430", type: "number", req: 1 },
        { k: "calcType", l: "\u0422\u0438\u043f \u0440\u0430\u0441\u0447\u0435\u0442\u0430", type: "select", opts: ["\u041a\u0430\u0441\u0441\u0430", "\u0420\u0430\u0441\u0447\u0435\u0442\u043d\u044b\u0439 \u0441\u0447\u0435\u0442"] },
        { k: "basis", l: "\u041e\u0441\u043d\u043e\u0432\u0430\u043d\u0438\u0435" },
        { k: "note", l: "\u041f\u0440\u0438\u043c\u0435\u0447\u0430\u043d\u0438\u0435", type: "textarea" }
      ],
      defaults: function () { return { date: today(), status: "\u041f\u0440\u043e\u0432\u0435\u0434\u0435\u043d", createdBy: state.user.last + " " + state.user.first, branch: "" }; },
      /* Поле «Сумма» не хранится в базе: при редактировании берём его из дебета или кредита. */
      editValue: function (row, k) {
        if (k === "amount") return (Number(row.debit) || 0) || (Number(row.credit) || 0);
      },
      beforeSave: function (row, form) {
        const amount = Number(form.amount) || 0;
        const income = row.opType === "\u041f\u0440\u0438\u0445\u043e\u0434";
        row.debit = income ? amount : 0;
        row.credit = income ? 0 : amount;
        const opening = DB.cashOperations.filter(function (x) { return x.id !== row.id; }).reduce(function (sum, x) { return sum + (Number(x.debit) || 0) - (Number(x.credit) || 0); }, 0);
        row.balance = opening + row.debit - row.credit;
        row.note = form.note || "";
        delete row.amount;
      }
    },
    sms: {
      title: "СМС оповещения", icon: "✉️", rows: function () { return DB.sms; },
      cols: [
        { k: "group", l: "Группа/Класс" }, { k: "target", l: "Кому" }, { k: "fio", l: "ФИО" }, { k: "phone", l: "Телефон" },
        { k: "text", l: "СМС", type: "text", max: 60 }, { k: "created", l: "Дата созд." }, { k: "createdBy", l: "Создал" },
        { k: "sentDate", l: "Дата отправки" }, { k: "alpha", l: "Альфанумер." }, { k: "event", l: "Событие" },
        { k: "status", l: "Статус", type: "status" }
      ],
      filters: [{ k: "status", l: "Статус СМС" }, { k: "event", l: "Событие" }, { k: "group", l: "Группа/Класс", opts: groupOpts }],
      addLabel: "Отправить СМС",
      form: [
        { k: "financial", l: "Кому", type: "select", opts: ["Студент", "Опекун"] },
        { k: "fio", l: "ФИО студента", type: "select", req: 1, opts: function () { return DB.students.map(function (s) { return s.fio; }); } },
        { k: "phone", l: "Телефон" }, { k: "event", l: "Событие", type: "select", opts: smsEventOpts },
        { k: "alpha", l: "Альфанумер", type: "select", opts: ["TAHSIL", "ILMCRM"] },
        { k: "text", l: "Текст СМС", type: "textarea", req: 1 },
        { k: "sendDate", l: "Дата отправки (если позже)", type: "date", virtual: true },
        { k: "sendTime", l: "Время отправки", type: "time", virtual: true }
      ],
      defaults: function () {
        return { target: "Студент", group: "", created: nowTime(), createdBy: state.user.last + " " + state.user.first, sentDate: "—", status: "В ожидании отправки" };
      },
      beforeSave: function (row, form) {
        row.target = form.financial || "Студент";
        const s = DB.students.find(function (x) { return x.fio === row.fio; });
        if (s) {
          if (!row.phone) row.phone = row.target === "Опекун" ? s.guardianPhone : s.phone;
          if (!row.group) { const g = DB.groups.find(function (x) { return x.code === s.groupId; }); row.group = g ? g.name : ""; }
        }
        if (form.sendDate) {
          row.sentDate = form.sendDate + " " + (form.sendTime && form.sendTime !== "—" ? form.sendTime : "10:00");
          row.status = "Запланировано";
        } else if (!row.id) {
          row.sentDate = "—";
        }
      }
    },
    subjects: {
      title: "Тематики вопросов", icon: "🧩", rows: function () { return DB.subjects; },
      cols: [{ k: "name", l: "Название" }, { k: "course", l: "Курс" }, { k: "level", l: "Уровень" }, { k: "maxScore", l: "Макс. балл" }],
      filters: [{ k: "course", l: "Курс", opts: courseOpts }, { k: "level", l: "Уровень", opts: levelOpts }],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "course", l: "Курс", type: "select", opts: courseOpts }, { k: "level", l: "Уровень", type: "select", opts: levelOpts }, { k: "maxScore", l: "Макс. балл", type: "number" }],
      defaults: function () { return { maxScore: 20 }; }
    },
    questions: {
      title: "Банк вопросов", icon: "❓", rows: function () { return DB.questions; },
      cols: [{ k: "course", l: "Курс" }, { k: "level", l: "Уровень" }, { k: "subject", l: "Тематика" }, { k: "type", l: "Тип вопроса" }, { k: "name", l: "Название" }, { k: "score", l: "Балл" }, { k: "status", l: "Статус", type: "status" }],
      filters: [{ k: "course", l: "Курс", opts: courseOpts }, { k: "level", l: "Уровень", opts: levelOpts }, { k: "type", l: "Тип вопроса", opts: function () { return qTypeOpts; } }],
      form: [
        { k: "name", l: "Название вопроса", req: 1 },
        { k: "course", l: "Курс", type: "select", opts: courseOpts },
        { k: "level", l: "Уровень", type: "select", opts: levelOpts },
        { k: "subject", l: "Тематика", type: "select", opts: function () { return DB.subjects.map(function (s) { return s.name; }); } },
        { k: "type", l: "Тип вопроса", type: "select", opts: function () { return qTypeOpts; } },
        { k: "score", l: "Балл", type: "number" }, { k: "status", l: "Статус", type: "select", opts: ["Активен", "Черновик"] }
      ],
      defaults: function () { return { score: 5, status: "Активен" }; }
    },
    orders: {
      title: "Продажа товаров", icon: "🛒", rows: function () { return DB.orders; },
      cols: [
        { k: "fio", l: "ФИО" }, { k: "group", l: "Группа/Класс" }, { k: "date", l: "Дата" }, { k: "content", l: "Содержимое" },
        { k: "sum", l: "Сумма", type: "money" }, { k: "discount", l: "Скидка", type: "money" }, { k: "total", l: "Сумма со скидкой", type: "money" },
        { k: "paid", l: "Оплачено", type: "money" }, { k: "debt", l: "Долг", type: "money" }, { k: "status", l: "Статус", type: "status" },
        { k: "branch", l: "Филиал" }, { k: "soldBy", l: "Продал" }
      ],
      filters: [{ k: "status", l: "Статус" }, { k: "branch", l: "Филиал", opts: branchOpts }, { k: "soldBy", l: "Продал" }, { k: "group", l: "Группа/Класс", opts: groupOpts }],
      form: [
        { k: "fio", l: "Студент", type: "select", opts: function () { return DB.students.map(function (s) { return s.fio; }); } },
        { k: "content", l: "Товар", type: "select", opts: function () { return DB.products.map(function (p) { return p.name; }); } },
        { k: "sum", l: "Сумма", type: "number" }, { k: "discount", l: "Скидка", type: "number" },
        { k: "paid", l: "Оплачено", type: "number" }, { k: "branch", l: "Филиал", type: "select", opts: branchOpts },
        { k: "status", l: "Статус", type: "select", opts: ["Новый", "Проведен", "Отменен"] }
      ],
      defaults: function () { return { date: today(), group: "", soldBy: state.user.last + " " + state.user.first }; },
      beforeSave: function (row) { row.sum = Number(row.sum) || 0; row.discount = Number(row.discount) || 0; row.total = row.sum - row.discount; row.paid = Number(row.paid) || 0; row.debt = Math.max(0, row.total - row.paid); }
    },
    nakladnie: {
      title: "Приходные накладные", icon: "📦", rows: function () { return DB.nakladnie; },
      cols: [
        { k: "number", l: "Номер" }, { k: "branch", l: "Филиал" }, { k: "count", l: "Кол-во товаров" }, { k: "sum", l: "Сумма", type: "money" },
        { k: "acceptedBy", l: "Принял" }, { k: "date", l: "Дата" }, { k: "createdBy", l: "Создал" }, { k: "status", l: "Статус", type: "status" }
      ],
      filters: [{ k: "status", l: "Статус" }, { k: "branch", l: "Филиал", opts: branchOpts }, { k: "acceptedBy", l: "Принял" }],
      form: [
        { k: "branch", l: "Филиал", type: "select", opts: branchOpts }, { k: "count", l: "Кол-во товаров", type: "number" },
        { k: "sum", l: "Сумма", type: "number" }, { k: "acceptedBy", l: "Принял", type: "select", opts: function () { return DB.users.map(function (u) { return u.fio; }); } },
        { k: "status", l: "Статус", type: "select", opts: ["Новый", "Проведен"] }
      ],
      defaults: function (n) { return { number: "ПН-" + (100 + n), date: today(), createdBy: state.user.last + " " + state.user.first }; }
    },
    pricelist: {
      title: "Прайс-лист", icon: "🏷️", rows: function () { return DB.pricelists; },
      cols: [{ k: "branch", l: "Филиал" }, { k: "name", l: "Название" }, { k: "count", l: "Кол-во тов." }, { k: "status", l: "Статус", type: "status" }],
      filters: [{ k: "branch", l: "Филиал", opts: branchOpts }, { k: "status", l: "Статус" }],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "branch", l: "Филиал", type: "select", opts: branchOpts }, { k: "count", l: "Кол-во товаров", type: "number" }, { k: "status", l: "Статус", type: "select", opts: ["Активен", "Черновик"] }],
      defaults: function () { return { addedBy: state.user.last + " " + state.user.first, addedDate: today() }; }
    },
    products: {
      title: "Справочник товаров", icon: "📖", rows: function () { return DB.products; },
      cols: [{ k: "name", l: "Название" }, { k: "unit", l: "Ед. изм." }, { k: "status", l: "Статус", type: "status" }],
      filters: [{ k: "category", l: "Категория", opts: catOpts }, { k: "status", l: "Статус" }],
      form: [
        { k: "name", l: "Название", req: 1 }, { k: "unit", l: "Ед. изм.", type: "select", opts: ["шт", "упак", "компл"] },
        { k: "status", l: "Статус", type: "select", opts: ["Активен", "Неактивен"] }
      ],
      defaults: function () { return { qty: 0, desc: "—", unit: "шт" }; }
    },
    categories: {
      title: "Категории товаров", icon: "🗂️", rows: function () { return DB.categories; },
      cols: [{ k: "name", l: "Название" }, { k: "status", l: "Статус", type: "status" }, { k: "addedBy", l: "Добавил" }, { k: "addedDate", l: "Дата доб." }, { k: "editedBy", l: "Редактировал" }, { k: "editedDate", l: "Дата редакт." }],
      filters: [{ k: "status", l: "Статус" }],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "status", l: "Статус", type: "select", opts: ["Активна", "Неактивна"] }],
      defaults: function () { return { addedBy: state.user.last + " " + state.user.first, addedDate: today(), editedBy: "—", editedDate: "—" }; }
    },
    branches: {
      title: "Филиалы", icon: "🏢", rows: function () { return DB.branches; },
      cols: [{ k: "name", l: "Название" }, { k: "status", l: "Статус", type: "status" }, { k: "director", l: "Директор" }, { k: "address", l: "Адрес" }],
      filters: [],
      form: [
        { k: "name", l: "Название", req: 1 }, { k: "director", l: "Директор" }, { k: "address", l: "Адрес" }, { k: "city", l: "Город" },
        { k: "alpha", l: "Альфанумер." }, { k: "status", l: "Статус", type: "select", opts: ["Активен", "Неактивен"] }
      ],
      defaults: function () { return { addedBy: state.user.last + " " + state.user.first, addedDate: today() }; }
    },
    courses: {
      title: "Курсы", icon: "🎓", rows: function () { return DB.courses; },
      cols: [{ k: "name", l: "Название" }, { k: "levels", l: "Уровни" }],
      filters: [],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "levels", l: "Уровни" }],
      defaults: function () { return { levels: "—" }; }
    },
    articles: {
      title: "Статьи расходов и приходов", icon: "📊", rows: function () { return DB.articles; },
      cols: [{ k: "name", l: "Название" }, { k: "status", l: "Статус", type: "status" }],
      filters: [{ k: "status", l: "Статус" }],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "status", l: "Статус", type: "select", opts: ["Активна", "Неактивна"] }],
      defaults: function () { return { status: "Активна" }; }
    },
    users: {
      title: "Пользователи", icon: "👤", rows: function () { return DB.users; },
      cols: [{ k: "fio", l: "ФИО" }, { k: "login", l: "Логин" }, { k: "role", l: "Должность" }],
      filters: [{ k: "role", l: "Должность" }],
      form: [{ k: "fio", l: "ФИО", req: 1 }, { k: "login", l: "Логин", req: 1 }, { k: "email", l: "E-mail", type: "email" }, { k: "role", l: "Должность", type: "select", opts: ["Директор", "Менеджер", "Преподаватель", "Кассир"] }],
      defaults: function () { return { role: "Менеджер" }; }
    },
    tariffs: {
      title: "Тарифы", icon: "💼", rows: function () { return DB.tariffs; },
      cols: [
        { k: "name", l: "Название" }, { k: "type", l: "Вид оплаты" }, { k: "amount", l: "Сумма начисл.", type: "money" },
        { k: "account", l: "Счет начисл." }, { k: "startDate", l: "Начинать с даты зачисл." }, { k: "skipExcused", l: "Не учит. проп. по уваж." }
      ],
      filters: [{ k: "type", l: "Вид оплаты", opts: function () { return tariffTypeOpts; } }],
      form: [
        { k: "name", l: "Название", req: 1 }, { k: "type", l: "Вид оплаты", type: "select", opts: function () { return tariffTypeOpts; } },
        { k: "amount", l: "Сумма начисления", type: "number" }, { k: "account", l: "Счет начисления", type: "select", opts: function () { return DB.articles.map(function (a) { return a.name; }); } },
        { k: "startDate", l: "Начинать с даты зачисления", type: "select", opts: ["Да", "Нет"] },
        { k: "skipExcused", l: "Не учитывать пропуски по уваж. причине", type: "select", opts: ["Да", "Нет"] },
        { k: "note", l: "Примечание", type: "textarea" }
      ],
      defaults: function () { return { startDate: "Да", skipExcused: "Нет", account: "Оплата обучения" }; }
    },
    ballTypes: {
      title: "Виды оценок", icon: "⭐", rows: function () { return DB.ballTypes; },
      cols: [
        { k: "name", l: "Название" }, { k: "short", l: "Короткое название" }, { k: "from", l: "Балл от" }, { k: "to", l: "Балл до" },
        { k: "step", l: "Шаг балла" }, { k: "exam", l: "Балл экз." }, { k: "nb", l: "Н/Б" },
        { k: "nbValid", l: "Н/Б по уважит." }, { k: "noScore", l: "Без балл." }, { k: "attendance", l: "Учесть посещ." }
      ],
      filters: [],
      form: [
        { k: "name", l: "Название", req: 1 }, { k: "short", l: "Короткое название" }, { k: "from", l: "Балл от", type: "number" }, { k: "to", l: "Балл до", type: "number" },
        { k: "step", l: "Шаг балла", type: "number" }, { k: "exam", l: "Балл экзамена", type: "select", opts: ["Да", "Нет"] },
        { k: "nb", l: "Н/Б" }, { k: "nbValid", l: "Н/Б по уважит.", type: "select", opts: ["Да", "Нет"] },
        { k: "noScore", l: "Без баллов", type: "select", opts: ["Да", "Нет"] }, { k: "attendance", l: "Учесть посещаемость", type: "select", opts: ["Да", "Нет"] }
      ],
      defaults: function () { return { from: 1, to: 5, step: 1, exam: "Нет", nb: "2", nbValid: "Нет", noScore: "Нет", attendance: "Нет" }; }
    },
    levels: {
      title: "Уровни курсов", icon: "📶", rows: function () { return DB.levels; },
      cols: [{ k: "short", l: "Короткое название" }, { k: "name", l: "Название" }],
      filters: [],
      form: [{ k: "short", l: "Короткое название", req: 1 }, { k: "name", l: "Название", req: 1 }],
      defaults: function () { return {}; }
    },
    journalTemplates: {
      title: "Шаблоны журнала", icon: "📒", rows: function () { return DB.journalTemplates; },
      cols: [{ k: "name", l: "Название" }, { k: "ratings", l: "Кол-во рейтингов" }, { k: "formula", l: "Формула итога" }],
      filters: [],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "ratings", l: "Кол-во рейтингов", type: "number" }, { k: "formula", l: "Формула итога" }],
      defaults: function () { return { ratings: 10, formula: "Средний балл" }; }
    },
    smsTemplates: {
      title: "Шаблоны СМС", icon: "📩", rows: function () { return DB.smsTemplates; },
      cols: [
        { k: "name", l: "Название" }, { k: "event", l: "Событие", type: "text", max: 40 }, { k: "auto", l: "Авто отправка" },
        { k: "translit", l: "Транслит" }
      ],
      filters: [{ k: "event", l: "Событие", opts: function () { return smsEventOpts; } }, { k: "status", l: "Статус" }],
      form: [
        { k: "name", l: "Название", req: 1 }, { k: "event", l: "Событие", type: "select", opts: function () { return smsEventOpts; } },
        { k: "auto", l: "Авто отправка", type: "select", opts: ["Да", "Нет"] }, { k: "translit", l: "Транслит", type: "select", opts: ["Да", "Нет"] },
        { k: "scheduled", l: "Отправлять в указанное время", type: "select", opts: ["Да", "Нет"] }, { k: "time", l: "Время отправки", type: "time" },
        { k: "text", l: "Содержание", type: "textarea", req: 1 }, { k: "status", l: "Статус", type: "select", opts: ["Активен", "Неактивен"] }
      ],
      defaults: function () { return { auto: "Да", translit: "Нет", scheduled: "Нет", time: "—", status: "Активен" }; }
    },
    printTemplates: {
      title: "Шаблоны печатных форм", icon: "🖨️", rows: function () { return DB.printTemplates; },
      cols: [{ k: "name", l: "Название" }, { k: "kind", l: "Вид печатной формы" }, { k: "status", l: "Статус", type: "status" }, { k: "addedBy", l: "Добавил" }, { k: "addedDate", l: "Дата добав." }],
      filters: [{ k: "kind", l: "Вид печатной формы" }, { k: "status", l: "Статус" }],
      form: [{ k: "name", l: "Название", req: 1 }, { k: "kind", l: "Вид печатной формы", type: "select", opts: ["Квитанция платежа", "Договор", "Справка", "Акт"] }, { k: "status", l: "Статус", type: "select", opts: ["Активен", "Черновик"] }],
      defaults: function () { return { addedBy: state.user.last + " " + state.user.first, addedDate: today() }; }
    }
  };

  const NAV = [
    { title: "Главное меню", items: [["students", "👥", "Студенты"], ["groups", "📚", "Группы"], ["schedule", "🗓️", "Расписание занятий"], ["payments", "💳", "Финансовые операц."], ["sms", "✉️", "СМС оповещения"], ["tasks", "✅", "Задачи сотрудников"]] },
    { title: "Аналитика", items: [["statistics", "📈", "Статистика"], ["graphics", "📉", "Графики"], ["reports", "📋", "Отчеты"]] },
    { title: "Тестирование", items: [["subjects", "🧩", "Тематики вопросов"], ["questions", "❓", "Банк вопросов"]] },
    { title: "Склад", items: [["orders", "🛒", "Продажа товаров"], ["stock", "📦", "Остатки"], ["nakladnie", "📥", "Приходные наклад."], ["pricelist", "🏷️", "Прайс-лист"], ["products", "📖", "Справочник товаров"], ["categories", "🗂️", "Категории товаров"]] },
    { title: "Администрирование", items: [["branches", "🏢", "Филиалы"], ["courses", "🎓", "Курсы"], ["articles", "📊", "Статьи расх. и прих."], ["users", "👤", "Пользователи"], ["tariffs", "💼", "Тарифы"], ["ballTypes", "⭐", "Виды оценок"], ["levels", "📶", "Уровни курсов"], ["journalTemplates", "📒", "Шаблоны журнала"], ["smsTemplates", "📩", "Шаблоны СМС"], ["printTemplates", "🖨️", "Шаблоны печатных форм"]] }
  ];

  /* ------------ Sidebar ------------ */
  function renderNav() {
    let html = "";
    NAV.forEach(function (grp) {
      html += '<div class="nav-title">' + esc(grp.title) + "</div>";
      grp.items.forEach(function (it) {
        html += '<button class="nav-item' + (state.section === it[0] ? " active" : "") + '" data-go="' + it[0] + '"><i>' + it[1] + "</i><span>" + esc(it[2]) + "</span></button>";
      });
    });
    $("#sideNav").innerHTML = html;
  }

  function renderMenus() {
    const notifs = SB ? [] : DB.notifications;
    const msgs = SB ? [] : DB.messages;
    $("#notifMenu").innerHTML = notifs.length ? notifs.map(function (n) {
      return '<div class="drop-item' + (n.unread ? " unread" : "") + '"><b>' + esc(n.title) + '</b><span>' + esc(n.text) + " · " + esc(n.time) + "</span></div>";
    }).join("") : '<div class="drop-item"><span class="muted">Нет уведомлений</span></div>';
    $("#msgMenu").innerHTML = msgs.length ? msgs.map(function (m) {
      return '<div class="drop-item"><b>' + esc(m.from) + " · " + esc(m.subject) + "</b><span>" + esc(m.text) + " · " + esc(m.time) + "</span></div>";
    }).join("") : '<div class="drop-item"><span class="muted">Нет сообщений</span></div>';
    const nb = $("#btnNotif .badge"), mb = $("#btnMsg .badge");
    const unread = notifs.filter(function (n) { return n.unread; }).length;
    if (nb) { nb.textContent = unread || ""; nb.style.display = unread ? "" : "none"; }
    if (mb) { mb.textContent = msgs.length || ""; mb.style.display = msgs.length ? "" : "none"; }
  }

  /* ------------ Generic helpers ------------ */
  function filterRows(rows, cfg) {
    let out = rows.slice();
    (cfg.filters || []).forEach(function (f) {
      const val = state.filters[f.k];
      if (val) out = out.filter(function (r) { const v = f.src ? f.src(r) : r[f.k]; return String(v) === String(val); });
    });
    if (cfg.dateRange) {
      function toIso(value) { const p = String(value || "").split("."); return p.length === 3 ? p[2] + "-" + p[1] + "-" + p[0] : String(value || ""); }
      if (state.dateFrom) out = out.filter(function (r) { return toIso(r.regDate) >= state.dateFrom; });
      if (state.dateTo) out = out.filter(function (r) { return toIso(r.regDate) <= state.dateTo; });
    }
    if (state.query) {
      const q = state.query.toLowerCase();
      out = out.filter(function (r) { return Object.keys(r).some(function (k) { return String(r[k]).toLowerCase().indexOf(q) !== -1; }); });
    }
    return out;
  }

  function cellHtml(r, col) {
    let v = col.calc ? col.calc(r) : r[col.k];
    if (col.type === "status") return stBadge(v);
    if (col.type === "money") {
      const n = Number(v) || 0;
      const cls = n > 0 ? "money-pos" : (n < 0 ? "money-neg" : "money-zero");
      return '<span class="' + cls + '">' + (n > 0 ? "+" : "") + money(n) + "</span>";
    }
    if (col.type === "sum") return v ? money(v) : '<span class="muted">—</span>';
    if (col.type === "num") return esc(Number(v) || 0);
    if (col.type === "text" && col.max) {
      const s = String(v == null ? "" : v);
      return '<span title="' + esc(s) + '">' + esc(s.length > col.max ? s.slice(0, col.max) + "…" : s) + "</span>";
    }
    return esc(v == null || v === "" ? "—" : v);
  }
  function cellText(r, col) {
    const v = col.calc ? col.calc(r) : r[col.k];
    if (col.type === "money" || col.type === "sum" || col.type === "num") return Number(v) || 0;
    return v == null ? "" : String(v);
  }
  function exportList(key) {
    const cfg = SECTIONS[key];
    if (!cfg) return;
    let all = cfg.rows();
    if (cfg.allOperations && state.showAllOperations) {
      all = all.concat(DB.cashOperations.map(function (r) {
        return { id: r.id, group: "", date: r.date, fio: "", type: r.opType, account: r.article, debit: r.debit, credit: r.credit, balance: r.balance, status: r.status, branch: r.branch, basis: r.basis, acceptedBy: r.createdBy };
      }));
    }
    let rows = filterRows(all, cfg);
    if (state.localQuery) {
      const q = state.localQuery.toLowerCase();
      rows = rows.filter(function (r) { return Object.keys(r).some(function (k) { return String(r[k]).toLowerCase().indexOf(q) !== -1; }); });
    }
    const sep = ";";
    function cell(x) { let s = String(x == null ? "" : x); return /["\n\r;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
    const head = cfg.cols.map(function (c) { return cell(c.l); }).join(sep);
    const body = rows.map(function (r) { return cfg.cols.map(function (c) { return cell(cellText(r, c)); }).join(sep); }).join("\r\n");
    const csv = "\ufeff" + head + "\r\n" + body;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = (getTitle(key) || key) + " " + today().replace(/\./g, "-") + ".csv";
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 100);
    toast("Экспортировано: " + rows.length + " записей");
  }

  function optList(f, rows) {
    let opts;
    if (f.opts) opts = typeof f.opts === "function" ? f.opts() : f.opts;
    else {
      const seen = [];
      (rows || []).forEach(function (r) {
        const v = f.src ? f.src(r) : r[f.k];
        if (v != null && v !== "" && String(v) !== "—" && seen.indexOf(String(v)) === -1) seen.push(String(v));
      });
      seen.sort();
      opts = seen;
    }
    return [{ v: "", l: f.l }].concat(opts.map(function (o) { return Array.isArray(o) ? { v: o[0], l: o[1] } : { v: o, l: o }; }));
  }

  function listSection(key) {
    const cfg = SECTIONS[key];
    let all = cfg.rows();
    if (cfg.allOperations && state.showAllOperations) {
      all = all.concat(DB.cashOperations.map(function (r) {
        const op = { id: r.id, group: "", date: r.date, fio: "", type: r.opType, account: r.article, debit: r.debit, credit: r.credit, balance: r.balance, status: r.status, branch: r.branch, basis: r.basis, acceptedBy: r.createdBy };
        /* Метка источника: строка из «Приходы и расходы», а не платёж. Не перечисляется, чтобы не попадать в поиск. */
        Object.defineProperty(op, "__source", { value: "cashOperations", enumerable: false });
        return op;
      }));
    }
    if (cfg.requireFilter && !state.filters[cfg.requireFilter]) {
      const req = (cfg.filters || []).find(function (f) { return f.k === cfg.requireFilter; });
      const options = optList(req, all);
      return '<div class="card"><div class="toolbar"><select data-filter="' + req.k + '">' + options.map(function (o) { return '<option value="' + esc(o.v) + '">' + esc(o.l) + "</option>"; }).join("") + '</select></div><div class="empty">Выберите курс...</div></div>';
    }
    const rows = filterRows(all, cfg);
    let html = '<div class="card">';
    html += '<div class="toolbar">';
    html += '<div class="filter-inline">';
    (cfg.filters || []).forEach(function (f) {
      html += '<select data-filter="' + f.k + '">' + optList(f, all).map(function (o) {
        return '<option value="' + esc(o.v) + '"' + (state.filters[f.k] === o.v ? " selected" : "") + ">" + esc(o.l) + "</option>";
      }).join("") + "</select>";
    });
    if (cfg.dateRange) html += '<input type="date" aria-label="Дата с" data-date-from value="' + esc(state.dateFrom || "") + '"><input type="date" aria-label="Дата по" data-date-to value="' + esc(state.dateTo || "") + '">';
    html += "</div>";
    if (cfg.allOperations) html += '<label class="filter-check"><input type="checkbox" data-all-operations' + (state.showAllOperations ? " checked" : "") + '>&#1042;&#1089;&#1077; &#1086;&#1087;&#1077;&#1088;&#1072;&#1094;&#1080;&#1080;</label>';
    html += '<div class="spacer"></div>';
    if (!cfg.noSearch) html += '<input type="text" data-local-search placeholder="Поиск..." value="' + esc(state.localQuery || "") + '" style="width:170px">';
    html += '<select data-length>' + [30, 100, 300, 500, 1000].map(function (n) { return '<option value="' + n + '"' + (Number(state.pageLength) === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select>";
    html += '<button class="btn" data-export="' + key + '" title="Скачать в Excel">&#11015; Excel</button>';
    if (!cfg.noAdd) html += '<button class="btn primary" data-add="' + key + '">&#65291; ' + esc(cfg.addLabel || "\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c") + "</button>";
    html += "</div>";

    let shown = rows;
    if (state.localQuery) {
      const q = state.localQuery.toLowerCase();
      shown = rows.filter(function (r) { return Object.keys(r).some(function (k) { return String(r[k]).toLowerCase().indexOf(q) !== -1; }); });
    }
    if (state.sort && state.sort.key) {
      const col = cfg.cols.find(function (c) { return c.k === state.sort.key; });
      shown = shown.slice().sort(function (a, b) {
        const av = col && col.calc ? col.calc(a) : a[state.sort.key];
        const bv = col && col.calc ? col.calc(b) : b[state.sort.key];
        const an = Number(av), bn = Number(bv);
        const cmp = av != null && bv != null && String(av) !== "" && String(bv) !== "" && Number.isFinite(an) && Number.isFinite(bn) ? an - bn : String(av == null ? "" : av).localeCompare(String(bv == null ? "" : bv), "ru");
        return state.sort.direction === "desc" ? -cmp : cmp;
      });
    }
    const pageLength = Math.max(1, Number(state.pageLength) || 30);
    const pageCount = Math.max(1, Math.ceil(shown.length / pageLength));
    state.page = Math.min(state.page, pageCount - 1);
    const offset = state.page * pageLength;
    const pageRows = shown.slice(offset, offset + pageLength);

    html += '<div class="table-wrap"><table><thead><tr><th>#</th>';
    cfg.cols.forEach(function (c) { const mark = state.sort && state.sort.key === c.k ? (state.sort.direction === "asc" ? " ▲" : " ▼") : ""; html += '<th data-sort="' + esc(c.k) + '" tabindex="0" aria-sort="' + (state.sort && state.sort.key === c.k ? (state.sort.direction === "asc" ? "ascending" : "descending") : "none") + '">' + esc(c.l) + mark + "</th>"; });
    html += '<th style="text-align:right"></th></tr></thead><tbody>';
    if (!shown.length) {
      html += '<tr><td colspan="' + (cfg.cols.length + 2) + '" class="empty">Записей не найдено. Измените фильтр или добавьте новую запись.</td></tr>';
    }
    pageRows.forEach(function (r, i) {
      html += "<tr><td>" + (offset + i + 1) + "</td>";
      cfg.cols.forEach(function (c) { html += "<td>" + cellHtml(r, c) + "</td>"; });
      if (key === "students") {
        html += '<td style="text-align:right"><div class="student-row-menu">' +
          '<button class="icon-act" title="&#1044;&#1077;&#1081;&#1089;&#1090;&#1074;&#1080;&#1103;" data-student-menu>&#9662;</button>' +
          '<div class="student-row-menu-items">' +
          '<button data-student-card="' + r.id + '">\u041a\u0430\u0440\u0442\u043e\u0447\u043a\u0430 \u0441\u0442\u0443\u0434\u0435\u043d\u0442\u0430</button>' +
          '<button data-edit="students" data-id="' + r.id + '">\u0420\u0435\u0434\u0430\u043a\u0442\u0438\u0440\u043e\u0432\u0430\u0442\u044c</button>' +
          '<button data-del="students" data-id="' + r.id + '">\u0423\u0434\u0430\u043b\u0438\u0442\u044c</button></div></div></td></tr>';
      } else {
        /* Строки «Приходы и расходы» в режиме «Все операции» редактируются и удаляются в своей таблице, а не в payments. */
        const rowKey = r.__source || key;
        html += '<td style="text-align:right"><div class="row-act" style="justify-content:flex-end">' +
          (rowKey === "payments" ? '<button class="icon-act" title="&#1063;&#1077;&#1082;" data-print-payment="' + r.id + '">&#128424;</button>' : '') +
          '<button class="icon-act" title="&#1048;&#1079;&#1084;&#1077;&#1085;&#1080;&#1090;&#1100;" data-edit="' + rowKey + '" data-id="' + r.id + '">&#9998;</button>' +
          '<button class="icon-act del" title="&#1059;&#1076;&#1072;&#1083;&#1080;&#1090;&#1100;" data-del="' + rowKey + '" data-id="' + r.id + '">&#128465;</button></div></td></tr>';
      }
    });
    html += "</tbody></table></div>";
    html += '<div class="table-pager"><span>Показано ' + (shown.length ? offset + 1 : 0) + "–" + Math.min(offset + pageLength, shown.length) + " из " + shown.length + ' записей</span><div><button class="btn" data-page-prev' + (state.page <= 0 ? " disabled" : "") + '>Назад</button><span class="page-number">' + (state.page + 1) + " / " + pageCount + '</span><button class="btn" data-page-next' + (state.page >= pageCount - 1 ? " disabled" : "") + '>Далее</button></div></div>';
    html += "</div>";
    return html;
  }

  /* Finance subpages observed in the reference site. */
  function financeSection() {
    const tab = state.financeTab || "payments";
    const tabs = [["payments", "\u041f\u043b\u0430\u0442\u0435\u0436\u0438"], ["cashOperations", "\u041f\u0440\u0438\u0445\u043e\u0434\u044b \u0438 \u0440\u0430\u0441\u0445\u043e\u0434\u044b"], ["balance", "\u0411\u0430\u043b\u0430\u043d\u0441"]];
    const nav = '<div class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (tab === t[0] ? ' active' : '') + '" data-finance-tab="' + t[0] + '">' + t[1] + '</button>'; }).join("") + "</div>";
    if (tab === "payments") return nav + listSection("payments");
    if (tab === "cashOperations") return nav + listSection("cashOperations");
    return nav + balanceFinanceSection();
  }
  function bindFinance() {
    $$("[data-finance-tab]").forEach(function (el) { el.onclick = function () { state.financeTab = el.dataset.financeTab; state.page = 0; state.filters = {}; render(); }; });
  }
  function balanceFinanceSection() {
    const paid = DB.payments.filter(function (r) { return !r.status || /\u043f\u0440\u043e\u0432\u0435\u0434/i.test(r.status); });
    const inRows = paid.concat(DB.cashOperations.filter(function (r) { return !r.status || /\u043f\u0440\u043e\u0432\u0435\u0434/i.test(r.status); }));
    const income = inRows.reduce(function (n, r) { return n + (Number(r.debit) || 0); }, 0);
    const expense = inRows.reduce(function (n, r) { return n + (Number(r.credit) || 0); }, 0);
    const total = income - expense;
    const period = today();
    const cols = ["#", "\u041f\u0435\u0440\u0438\u043e\u0434", "\u041e\u0441\u0442\u0430\u0442\u043e\u043a \u043d\u0430 \u043d\u0430\u0447\u0430\u043b\u043e", "\u041e\u043f\u043b\u0430\u0442\u044b \u0437\u0430 \u043e\u0431\u0443\u0447\u0435\u043d\u0438\u0435", "\u041f\u0440\u043e\u0447\u0438\u0435 \u043f\u0440\u0438\u0445\u043e\u0434\u044b", "\u041f\u0440\u043e\u0447\u0438\u0435 \u0440\u0430\u0441\u0445\u043e\u0434\u044b", "\u041e\u0431\u043e\u0440\u043e\u0442", "\u041e\u0441\u0442\u0430\u0442\u043e\u043a \u043d\u0430 \u043a\u043e\u043d\u0435\u0446"];
    const tuition = paid.filter(function (r) { return /\u043e\u0431\u0443\u0447/i.test(r.type || ""); }).reduce(function (n,r) { return n + (Number(r.debit)||0); },0);
    return '<div class="toolbar"><select aria-label="\u0424\u0438\u043b\u044c\u0442\u0440 \u0431\u0430\u043b\u0430\u043d\u0441\u0430"><option>\u041f\u043e \u0434\u043d\u044f\u043c (\u0412\u0441\u0435 \u0444\u0438\u043b\u0438\u0430\u043b\u044b)</option></select></div>' +
      '<div class="table-wrap"><table><thead><tr>' + cols.map(function(c){return '<th>'+c+'</th>';}).join("") + '</tr></thead><tbody><tr><td>1</td><td>' + esc(period) + '</td><td>' + money(0) + '</td><td>' + money(tuition) + '</td><td>' + money(Math.max(0,income-tuition)) + '</td><td>' + money(expense) + '</td><td>' + money(total) + '</td><td>' + money(total) + '</td></tr></tbody></table></div>';
  }

  /* ------------ Custom sections ------------ */
  function homeSection() {
    const st = DB.students || [], gr = DB.groups || [];
    const debtors = st.filter(function (s) { return Number(s.balance) < 0; });
    const debtSum = debtors.reduce(function (a, s) { return a + Math.abs(Number(s.balance) || 0); }, 0);
    const posSum = st.reduce(function (a, s) { return a + Math.max(0, Number(s.balance) || 0); }, 0);
    const active = st.filter(function (s) { return s.status === "Активен"; }).length;
    const byGroup = gr.map(function (g) { return [g.name, st.filter(function (s) { return s.groupId === g.code; }).length]; }).slice(0, 8);
    let html = '<h2 class="home-title">УЦ «Илм-Омуз»</h2>';
    html += '<div class="kpi-grid">' +
      kpi("👥", st.length, "Студентов", active + " активных", "") +
      kpi("🎓", gr.length, "Групп", "", "") +
      kpi("⚠️", debtors.length, "Должников", money(debtSum), "") +
      kpi("💰", money(posSum), "Общий баланс", "", "") +
      "</div>";
    html += '<div class="card"><div class="card-head"><h3>Студенты по группам</h3></div><div class="card-body">' + (byGroup.length ? bars(byGroup) : '<p class="muted">Нет данных</p>') + "</div></div>";
    html += '<div class="card"><div class="card-head"><h3>О системе</h3></div><div class="card-body"><p class="muted">Ilm Omuz — система управления учебным центром: студенты, группы, расписание, платежи, склад и задачи. Версия 1.0.</p></div></div>';
    return html;
  }
  function kpi(icon, val, label, sub, dir) {
    return '<div class="kpi"><div class="kpi-icon">' + icon + '</div><div><b>' + val + "</b><span>" + esc(label) + '</span><br><small class="' + dir + '">' + esc(sub) + "</small></div></div>";
  }
  function bars(data, fmt) {
    const max = Math.max.apply(null, data.map(function (d) { return d[1]; })) || 1;
    return '<div class="bars">' + data.map(function (d, i) {
      return '<div class="bar-col"><div class="bar' + (i % 2 ? " alt" : "") + '" style="height:' + Math.max(4, Math.round(d[1] / max * 100)) + '%" title="' + esc(d[0]) + ": " + esc(fmt ? fmt(d[1]) : d[1]) + '"></div><small>' + esc(d[0]) + "</small></div>";
    }).join("") + "</div>";
  }

  function scheduleSection() {
    const anchor = state.calendarDate ? new Date(state.calendarDate) : new Date();
    const view = state.calendarView || "month";
    const names = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
    let start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    if (view === "month") {
      start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    } else if (view === "week" || view === "agenda") {
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    }
    const count = view === "month" ? 42 : (view === "day" ? 1 : 7);
    const end = new Date(start); end.setDate(start.getDate() + count - 1);
    const heading = view === "month" ? anchor.toLocaleDateString("ru-RU", { month: "long", year: "numeric" }) + " г." :
      (count === 1 ? anchor.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }) : start.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) + " — " + end.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }));
    const lessons = DB.lessons.filter(function (l) { return (!state.filters.course || l.course === state.filters.course) && (!state.filters.level || l.level === state.filters.level); });
    let html = '<div class="filter-inline" style="margin:0 0 10px">' + selectHtml("course", "Выберите курс", courseOpts()) + selectHtml("level", "Выберите уровень", levelOpts()) + "</div>";
    html += '<div class="card calendar-card"><div class="calendar-toolbar"><div class="calendar-nav"><button class="btn" data-cal-step="-1" aria-label="Предыдущий период">‹</button><button class="btn" data-cal-step="1" aria-label="Следующий период">›</button><button class="btn primary" data-cal-today>Сегодня</button></div><h3>' + esc(heading) + '</h3><div class="calendar-views">' +
      [["month", "Месяц"], ["week", "Неделя"], ["day", "День"], ["agenda", "Повестка дня"]].map(function (v) { return '<button class="btn' + (view === v[0] ? " primary" : "") + '" data-cal-view="' + v[0] + '">' + v[1] + "</button>"; }).join("") + '</div></div>';
    const weekdays = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"];
    if (view === "agenda") {
      html += '<div class="agenda-list">';
      for (let i = 0; i < count; i++) { const day = new Date(start); day.setDate(start.getDate() + i); const dayLessons = lessons.filter(function (l) { return l.day === names[day.getDay()] || l.date === day.toISOString().slice(0, 10); }); html += '<div class="agenda-day"><b>' + esc(day.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })) + '</b><span>' + (dayLessons.length ? dayLessons.map(function (l) { return esc(l.time || "") + " " + esc(l.group || ""); }).join(" · ") : "") + "</span></div>"; }
      html += "</div>";
    } else {
      html += '<div class="calendar-grid ' + (view === "day" ? "calendar-day-view" : "") + '"><div class="calendar-week-number">Нед</div>';
      const cols = view === "day" ? [weekdays[(start.getDay() + 6) % 7]] : weekdays;
      cols.forEach(function (d) { html += '<div class="calendar-weekday">' + d + "</div>"; });
      const weeks = Math.ceil(count / cols.length);
      for (let week = 0; week < weeks; week++) {
        const weekDate = new Date(start); weekDate.setDate(start.getDate() + week * cols.length);
        html += '<div class="calendar-week-number">' + isoWeek(weekDate) + "</div>";
        for (let col = 0; col < cols.length; col++) {
          const day = new Date(start); day.setDate(start.getDate() + week * cols.length + col);
          if (day > end) break;
          const inMonth = day.getMonth() === anchor.getMonth();
          const dayLessons = lessons.filter(function (l) { return l.day === names[day.getDay()] || l.date === day.toISOString().slice(0, 10); });
          html += '<div class="calendar-day' + (inMonth || view !== "month" ? "" : " outside") + (day.toDateString() === new Date().toDateString() ? " today" : "") + '"><span>' + day.getDate() + "</span>" + dayLessons.map(function (l) { return '<div class="calendar-event">' + esc(l.time || "") + " " + esc(l.group || "") + "</div>"; }).join("") + "</div>";
        }
      }
      html += "</div>";
    }
    return html + "</div>";
  }
  function isoWeek(date) { const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return Math.ceil((((d - yearStart) / 86400000) + 1) / 7); }
  function selectHtml(key, label, opts) {
    return '<select data-filter="' + key + '"><option value="">' + esc(label) + "</option>" + opts.map(function (o) { return '<option value="' + esc(o) + '"' + (state.filters[key] === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>";
  }

  function tasksSection() {
    if (!state.taskBoardId) {
      const q = (state.boardQuery || "").toLowerCase();
      const boards = DB.taskBoards.filter(function (b) { return (!state.boardActiveOnly || b.active) && (!q || b.name.toLowerCase().indexOf(q) !== -1); });
      let html = '<div class="card"><div class="toolbar"><a class="btn primary" data-add-board>＋ Добавить</a><div class="spacer"></div><input type="text" data-board-search placeholder="Найти доску" value="' + esc(state.boardQuery || "") + '"><label class="check-inline"><input type="checkbox" data-board-active-only' + (state.boardActiveOnly ? " checked" : "") + '> Только активные</label></div>';
      if (!boards.length) html += '<div class="empty-board"><h3>Пока нет активных досок.</h3></div>';
      else html += '<div class="board-list">' + boards.map(function (b) { return '<button class="board-tile" data-board-open="' + b.id + '"><b>' + esc(b.name) + '</b></button>'; }).join("") + "</div>";
      return html + "</div>";
    }
    const board = DB.taskBoards.find(function (b) { return String(b.id) === String(state.taskBoardId); });
    if (!board) { state.taskBoardId = null; return tasksSection(); }
    const boardTasks = DB.tasks.filter(function (t) { return String(t.boardId) === String(board.id); });
    const cols = ["Новые", "В работе", "Готово"];
    let html = '<div class="card"><div class="toolbar"><button class="btn" data-board-back>←</button><b>' + esc(board.name) + '</b><div class="spacer"></div>' +
      '<input type="text" data-local-search placeholder="Найти задачу..." value="' + esc(state.localQuery || "") + '" style="width:180px">' +
      '<button class="btn primary" data-add-task>＋ Добавить</button></div><div class="card-body"><div class="kanban">';
    cols.forEach(function (st) {
      const list = boardTasks.filter(function (t) { return t.status === st && (!state.localQuery || (t.title + " " + t.desc).toLowerCase().indexOf(state.localQuery.toLowerCase()) !== -1); });
      html += '<div class="kcol"><h4><span>' + st + '</span><span class="badge-st st-gray">' + list.length + "</span></h4>";
      list.forEach(function (t) {
        html += '<div class="kcard"><b>' + esc(t.title) + "</b><p>" + esc(t.desc) + '</p><div class="kmeta"><span>👤 ' + esc(t.who) + "</span><span>📅 " + esc(t.due) + '</span><span class="prio prio-' + esc(t.priority) + '">' + esc(t.priority) + "</span></div>" +
          '<div class="row-act" style="margin-top:8px;justify-content:flex-end">' +
          (st !== "Новые" ? '<button class="icon-act" title="Назад" data-task-move="' + t.id + '" data-to="' + cols[cols.indexOf(st) - 1] + '">←</button>' : "") +
          (st !== "Готово" ? '<button class="icon-act" title="Вперёд" data-task-move="' + t.id + '" data-to="' + cols[cols.indexOf(st) + 1] + '">→</button>' : "") +
          '<button class="icon-act" title="Изменить" data-edit-task="' + t.id + '">✎</button>' +
          '<button class="icon-act del" title="Удалить" data-del-task="' + t.id + '">🗑</button></div></div>';
      });
      html += "</div>";
    });
    html += "</div></div></div>";
    return html;
  }

  function statisticsSection() {
    const fc = state.filters.course, fl = state.filters.level;
    const gr = (DB.groups || []).filter(function (g) { return (!fc || g.course === fc) && (!fl || g.level === fl); });
    const codes = {}; gr.forEach(function (g) { codes[g.code] = 1; });
    const st = (DB.students || []).filter(function (s) { return codes[s.groupId]; });
    const debtors = st.filter(function (s) { return Number(s.balance) < 0; }).length;
    const balSum = st.reduce(function (a, s) { return a + (Number(s.balance) || 0); }, 0);
    const byGroup = gr.map(function (g) { return [g.name, st.filter(function (s) { return s.groupId === g.code; }).length]; }).slice(0, 10);
    let html = '<div class="card"><div class="toolbar"><div class="filter-inline">' + selectHtml("course", "Выберите курс", courseOpts()) + selectHtml("level", "Выберите уровень", levelOpts()) + "</div></div></div>";
    html += '<div class="kpi-grid">' +
      kpi("👥", st.length, "Студентов", "", "") +
      kpi("🎓", gr.length, "Групп", "", "") +
      kpi("⚠️", debtors, "Должников", "", "") +
      kpi("💰", money(balSum), "Баланс", "", "") +
      "</div>";
    html += '<div class="card"><div class="card-head"><h3>Студенты по группам</h3></div><div class="card-body">' + (byGroup.length ? bars(byGroup) : '<p class="muted">Нет данных</p>') + "</div></div>";
    return html;
  }

  function graphicsSection() {
    const st = DB.students || [], gr = DB.groups || [];
    const byGroup = gr.map(function (g) { return [g.name, st.filter(function (s) { return s.groupId === g.code; }).length]; }).slice(0, 10);
    const statuses = ["Активен", "Заморожен", "Выпущен"];
    const byStatus = statuses.map(function (sName) { return [sName, st.filter(function (s) { return s.status === sName; }).length]; });
    return '<div class="card"><div class="card-head"><h3>Студенты по группам</h3></div><div class="card-body">' + (byGroup.length ? bars(byGroup) : '<p class="muted">Нет данных</p>') + "</div></div>" +
      '<div class="card"><div class="card-head"><h3>Студенты по статусу</h3></div><div class="card-body">' + (st.length ? bars(byStatus) : '<p class="muted">Нет данных</p>') + "</div></div>";
  }

  const REPORTS = [
    { id: "payments", title: "Отчёт по платежам", desc: "Поступления и расходы за период с разбивкой по филиалам." },
    { id: "students", title: "Отчёт по студентам", desc: "Список студентов, групп и балансов на текущую дату." },
    { id: "debts", title: "Задолженности", desc: "Студенты с отрицательным балансом и суммой долга." },
    { id: "sales", title: "Продажи товаров", desc: "Реализация товаров, скидки и остаток долга." },
    { id: "attendance", title: "Посещаемость групп", desc: "Средняя посещаемость по каждой группе за месяц." },
    { id: "stock", title: "Остатки на складе", desc: "Количество и стоимость товаров на складе." }
  ];
  function reportsSection() {
    return '<div class="report-grid">' + REPORTS.map(function (r) {
      return '<div class="report-card" data-report="' + r.id + '"><b>' + esc(r.title) + "</b><p>" + esc(r.desc) + "</p></div>";
    }).join("") + "</div>";
  }
  function openReport(id) {
    const rep = REPORTS.find(function (r) { return r.id === id; });
    let head = "", rows = [], title = rep.title;
    if (id === "payments") {
      head = ["Дата", "ФИО", "Тип расчета", "Дебет", "Кредит", "Статус"];
      rows = DB.payments.slice(0, 10).map(function (p) { return [p.date, p.fio, p.type, p.debit ? money(p.debit) : "—", p.credit ? money(p.credit) : "—", p.status]; });
    } else if (id === "students") {
      head = ["ID", "ФИО", "Группа", "Статус", "Баланс"];
      rows = DB.students.slice(0, 12).map(function (s) { const g = DB.groups.find(function (x) { return x.code === s.groupId; }); return [s.code, s.fio, g ? g.name : "—", s.status, money(s.balance)]; });
    } else if (id === "debts") {
      head = ["ФИО", "Телефон", "Баланс"];
      rows = DB.students.filter(function (s) { return s.balance < 0; }).map(function (s) { return [s.fio, s.phone, money(s.balance)]; });
      if (!rows.length) rows = [["—", "—", "Нет должников"]];
    } else if (id === "sales") {
      head = ["Дата", "ФИО", "Содержимое", "Сумма со скидкой", "Оплачено", "Долг"];
      rows = DB.orders.slice(0, 10).map(function (o) { return [o.date, o.fio, o.content, money(o.total), money(o.paid), money(o.debt)]; });
    } else if (id === "attendance") {
      head = ["Группа", "Преподаватель", "Посещаемость"];
      rows = [["Starter 14:50", "Саидова Нилуфар", "94%"], ["Beginner 16:00", "Иванова Мария", "88%"], ["Elementary 09:00", "Саидова Нилуфар", "91%"], ["Deutsch A1", "Федорова Ольга", "90%"]];
    } else {
      head = ["Товар", "Остаток", "Ед.", "Цена", "Сумма"];
      rows = DB.products.map(function (p) { return [p.name, p.qty, p.unit, money(p.price), money(p.qty * p.price)]; });
    }
    let html = '<div class="table-wrap"><table><thead><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    openModal(title, html, '<button class="btn primary" data-close-modal>Закрыть</button>');
  }

  function stockSection() {
    const rows = DB.products.map(function (p) {
      return { id: p.id, name: p.name, unit: p.unit, category: p.category, branch: p.branch || DB.branches[(p.id - 1) % DB.branches.length].name, qty: p.qty, price: p.price };
    }).filter(function (p) {
      return (!state.filters.branch || state.filters.branch === p.branch) && (!state.filters.category || state.filters.category === p.category);
    });
    let html = '<div class="card"><div class="toolbar"><div class="filter-inline">' +
      selectHtml("branch", "Филиал", branchOpts()) + selectHtml("category", "Категория", catOpts()) +
      '</div><div class="spacer"></div><input type="text" data-local-search placeholder="Поиск..." style="width:160px"></div>';
    let shown = rows;
    if (state.localQuery) { const q = state.localQuery.toLowerCase(); shown = rows.filter(function (r) { return r.name.toLowerCase().indexOf(q) !== -1; }); }
    const pageLength = Math.max(1, Number(state.pageLength) || 30), pageCount = Math.max(1, Math.ceil(shown.length / pageLength));
    state.page = Math.min(state.page, pageCount - 1);
    const offset = state.page * pageLength, pageRows = shown.slice(offset, offset + pageLength);
    html += '<div class="toolbar"><select data-length>' + [30, 100, 300, 500, 1000].map(function (n) { return '<option value="' + n + '"' + (pageLength === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></div>";
    html += '<div class="table-wrap"><table><thead><tr><th>#</th><th><input type="checkbox" aria-label="Выбрать все товары" data-stock-select-all></th><th>Название</th><th>Ед. изм.</th><th>Остаток</th><th>Цена</th></tr></thead><tbody>' +
      pageRows.map(function (r, i) {
        return "<tr><td>" + (offset + i + 1) + '</td><td><input type="checkbox" aria-label="Выбрать товар" data-stock-item="' + r.id + '"></td><td><b>' + esc(r.name) + "</b></td><td>" + esc(r.unit) + '</td><td><span class="badge-st ' + (r.qty < 8 ? "st-red" : "st-green") + '">' + r.qty + "</span></td><td>" + money(r.price) + "</td></tr>";
      }).join("") + "</tbody></table></div></div>";
    html = html.slice(0, -"</div></div>".length) + '</div><div class="table-pager"><span>Показано ' + (shown.length ? offset + 1 : 0) + "–" + Math.min(offset + pageLength, shown.length) + " из " + shown.length + ' записей</span><div><button class="btn" data-page-prev' + (state.page <= 0 ? " disabled" : "") + '>Назад</button><span class="page-number">' + (state.page + 1) + " / " + pageCount + '</span><button class="btn" data-page-next' + (state.page >= pageCount - 1 ? " disabled" : "") + '>Далее</button></div></div></div>';
    return html;
  }

  function profileSection() {
    const u = state.user;
    return '<div class="profile-grid">' +
      '<div class="card"><div class="card-head"><h3>Личная информация</h3></div><div class="card-body"><form id="profileForm">' +
      '<div class="form-grid">' +
      fieldInput("pfLast", "Фамилия", u.last) + fieldInput("pfFirst", "Имя", u.first) + fieldInput("pfSur", "Отчество", u.sur) +
      '<div class="field"><label>Пол</label><select id="pfGender"><option' + (u.gender === "М" ? " selected" : "") + '>М</option><option' + (u.gender === "Ж" ? " selected" : "") + ">Ж</option></select></div>" +
      fieldInput("pfEmail", "E-mail", u.email, "email") + fieldInput("pfPhone", "Телефон", u.phone) +
      "</div><h3 style=\"font-size:15px;margin:20px 0 10px\">Изменить пароль</h3>" +
      '<div class="form-grid">' + fieldInput("pfPass1", "Новый пароль", "", "password") + fieldInput("pfPass2", "Подтверждение", "", "password") + "</div>" +
      '<div style="margin-top:16px;display:flex;gap:8px"><button type="submit" class="btn primary">Сохранить</button><button type="reset" class="btn">Отмена</button></div>' +
      "</form></div></div>" +
      '<div class="card"><div class="card-head"><h3>Общая информация</h3></div><div class="card-body">' +
      infoRow("Логин", u.login) + infoRow("Должность", u.role) + infoRow("Последний вход", "16.12.2026 17:16:07") + infoRow("Текущий вход", nowTime()) +
      infoRow("Филиал", "Центральный") + infoRow("Статус", "Активен") +
      "</div></div></div>";
  }
  function fieldInput(id, label, val, type) {
    return '<div class="field"><label>' + esc(label) + '</label><input id="' + id + '" type="' + (type || "text") + '" value="' + esc(val) + '"></div>';
  }
  function infoRow(l, v) { return '<div class="info-row"><span>' + esc(l) + "</span><b>" + esc(v) + "</b></div>"; }

  /* ------------ Render dispatcher ------------ */
  function getTitle(key) {
    if (key === "home") return "Главная";
    if (key === "profile") return "Мой профиль";
    if (key === "schedule") return "Расписание занятий";
    if (key === "tasks") return "Задачи сотрудников";
    if (key === "statistics") return "Статистика";
    if (key === "graphics") return "Графики";
    if (key === "reports") return "Отчеты";
    if (key === "stock") return "Остатки товаров";
    return SECTIONS[key] ? SECTIONS[key].title : "Главная";
  }

  function render() {
    renderNav();
    const key = state.section;
    $("#pageTitle").textContent = getTitle(key);
    $("#crumbTitle").textContent = getTitle(key);
    let html = "";
    if (key === "home") html = homeSection();
    else if (key === "profile") html = profileSection();
    else if (key === "schedule") html = scheduleSection();
    else if (key === "tasks") html = tasksSection();
    else if (key === "statistics") html = statisticsSection();
    else if (key === "graphics") html = graphicsSection();
    else if (key === "reports") html = reportsSection();
    else if (key === "stock") html = stockSection();
    else if (key === "payments") html = financeSection();
    else if (SECTIONS[key]) html = listSection(key);
    const page = $("#page");
    page.innerHTML = html;
    if (key === "payments") bindFinance();
    if (key === "profile") bindProfile();
    if (key === "reports") $$("[data-report]").forEach(function (el) { el.onclick = function () { openReport(el.dataset.report); }; });
    // bind common list events
    $$('[data-date-from]', page).forEach(function (el) { el.onchange = function () { state.dateFrom = el.value; state.page = 0; render(); }; });
    $$('[data-date-to]', page).forEach(function (el) { el.onchange = function () { state.dateTo = el.value; state.page = 0; render(); }; });
    $$("[data-filter]", page).forEach(function (el) {
      el.onchange = function () { state.filters[el.dataset.filter] = el.value; state.localQuery = ""; state.page = 0; render(); };
    });
    $$("[data-local-search]", page).forEach(function (el) {
      el.oninput = function () { state.localQuery = el.value; state.page = 0; const pos = el.selectionStart; render(); const n = $("[data-local-search]"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    });
    const allOperations = $("[data-all-operations]", page);
    if (allOperations) allOperations.onchange = function () { state.showAllOperations = this.checked; state.page = 0; render(); };
    const length = $("[data-length]", page);
    if (length) length.onchange = function () { state.pageLength = Number(this.value) || 30; state.page = 0; render(); };
    $$('[data-sort]', page).forEach(function (el) {
      const sort = function () { const same = state.sort && state.sort.key === el.dataset.sort; state.sort = { key: el.dataset.sort, direction: same && state.sort.direction === "asc" ? "desc" : "asc" }; state.page = 0; render(); };
      el.onclick = sort; el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sort(); } };
    });
    const prev = $("[data-page-prev]", page), next = $("[data-page-next]", page);
    if (prev) prev.onclick = function () { state.page = Math.max(0, state.page - 1); render(); };
    if (next) next.onclick = function () { state.page++; render(); };
    const selectAllStock = $("[data-stock-select-all]", page);
    if (selectAllStock) selectAllStock.onchange = function () { $$('[data-stock-item]', page).forEach(function (box) { box.checked = selectAllStock.checked; }); };
    $$("[data-student-menu]", page).forEach(function (el) { el.onclick = function () { el.closest(".student-row-menu").classList.toggle("open"); }; });
    $$("[data-student-card]", page).forEach(function (el) { el.onclick = function () { const row = DB.students.find(function (r) { return Number(r.id) === Number(el.dataset.studentCard); }); if (row) openStudentCard(row); }; });
    $$("[data-print-payment]", page).forEach(function (el) {
      el.onclick = function () { const row = DB.payments.find(function (p) { return Number(p.id) === Number(el.dataset.printPayment); }); if (row) printPaymentReceipt(row); };
    });
    $$("[data-add]", page).forEach(function (el) { el.onclick = function () { openForm(el.dataset.add); }; });
    $$("[data-export]", page).forEach(function (el) { el.onclick = function () { exportList(el.dataset.export); }; });
    $$("[data-edit]", page).forEach(function (el) { el.onclick = function () { openForm(el.dataset.edit, Number(el.dataset.id)); }; });
    $$("[data-del]", page).forEach(function (el) { el.onclick = function () { confirmDelete(el.dataset.del, Number(el.dataset.id)); }; });
    if (key === "schedule") bindSchedule();
    if (key === "tasks") bindTasks();
  }

  function bindSchedule() {
    $$('[data-cal-view]').forEach(function (el) { el.onclick = function () { state.calendarView = el.dataset.calView; render(); }; });
    $$('[data-cal-step]').forEach(function (el) { el.onclick = function () { const d = state.calendarDate ? new Date(state.calendarDate) : new Date(); const step = state.calendarView === "month" || !state.calendarView ? "month" : (state.calendarView === "day" ? "day" : "week"); d.setDate(d.getDate() + Number(el.dataset.calStep) * (step === "month" ? 0 : step === "day" ? 1 : 7)); if (step === "month") d.setMonth(d.getMonth() + Number(el.dataset.calStep)); state.calendarDate = d; render(); }; });
    const todayButton = $("[data-cal-today]");
    if (todayButton) todayButton.onclick = function () { state.calendarDate = new Date(); render(); };
  }

  function bindTasks() {
    const addBoard = $("[data-add-board]");
    if (addBoard) addBoard.onclick = function () {
      openModal("Создание новой доски", '<div class="field"><label>Название:</label><input id="boardName" type="text" required></div>', '<button class="btn primary" id="boardCreate">Создать</button><button class="btn" data-close-modal>Отмена</button>');
      $("#boardCreate").onclick = async function () {
        const name = $("#boardName").value.trim();
        if (!name) { toast("Введите название доски"); return; }
        const btn = this; btn.disabled = true;
        try {
          await dbInsert("taskBoards", { name: name, active: true });
          if (!SB) localStorage.setItem(LOCAL_BOARDS_KEY, JSON.stringify(DB.taskBoards));
          closeModal(); render(); toast("Доска создана");
        } catch (e) { toast("Ошибка сохранения: " + (e.message || e)); }
        finally { btn.disabled = false; }
      };
    };
    const boardSearch = $("[data-board-search]");
    if (boardSearch) boardSearch.oninput = function () { state.boardQuery = this.value; const pos = this.selectionStart; render(); const input = $("[data-board-search]"); if (input) { input.focus(); input.setSelectionRange(pos, pos); } };
    const activeOnly = $("[data-board-active-only]");
    if (activeOnly) activeOnly.onchange = function () { state.boardActiveOnly = this.checked; render(); };
    $$('[data-board-open]').forEach(function (el) { el.onclick = function () { state.taskBoardId = el.dataset.boardOpen; state.localQuery = ""; render(); }; });
    const back = $("[data-board-back]");
    if (back) back.onclick = function () { state.taskBoardId = null; state.localQuery = ""; render(); };
    const add = $("[data-add-task]");
    if (add) add.onclick = function () { openTaskForm(); };
    $$("[data-task-move]").forEach(function (el) {
      el.onclick = async function () {
        const t = DB.tasks.find(function (x) { return x.id === Number(el.dataset.taskMove) && String(x.boardId) === String(state.taskBoardId); });
        if (!t) return;
        try {
          await dbUpdate("tasks", t.id, { status: el.dataset.to });
          t.status = el.dataset.to; render(); toast("Статус задачи: " + t.status);
        } catch (e) { toast("Ошибка сохранения: " + (e.message || e)); }
      };
    });
    $$("[data-edit-task]").forEach(function (el) {
      el.onclick = function () { openTaskForm(DB.tasks.find(function (x) { return x.id === Number(el.dataset.editTask) && String(x.boardId) === String(state.taskBoardId); })); };
    });
    $$("[data-del-task]").forEach(function (el) {
      el.onclick = async function () {
        const id = Number(el.dataset.delTask);
        const i = DB.tasks.findIndex(function (x) { return x.id === id && String(x.boardId) === String(state.taskBoardId); });
        if (i < 0) return;
        try {
          await dbDelete("tasks", id);
          DB.tasks.splice(i, 1); render(); toast("Задача удалена");
        } catch (e) { toast("Ошибка удаления: " + (e.message || e)); }
      };
    });
  }
  function openTaskForm(task) {
    const t = task || { title: "", desc: "", who: state.user.last + " " + state.user.first, due: today(), priority: "Средний", status: "Новые" };
    openModal(task ? "Изменить задачу" : "Новая задача",
      '<div class="field"><label>Название</label><input id="tkTitle" value="' + esc(t.title) + '"></div>' +
      '<div class="field"><label>Описание</label><textarea id="tkDesc">' + esc(t.desc) + "</textarea></div>" +
      '<div class="grid-2"><div class="field"><label>Исполнитель</label><select id="tkWho">' + DB.teachers.map(function (n) { return '<option value="' + esc(n) + '"' + (n === t.who ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label>Срок</label><input id="tkDue" type="date"></div>' +
      '<div class="field"><label>Приоритет</label><select id="tkPrio">' + ["Высокий", "Средний", "Низкий"].map(function (p) { return '<option value="' + p + '"' + (p === t.priority ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label>Статус</label><select id="tkStatus">' + ["Новые", "В работе", "Готово"].map(function (s) { return '<option value="' + s + '"' + (s === t.status ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></div></div>",
      '<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="tkSave">Сохранить</button>');
    $("#tkSave").onclick = async function () {
      const title = $("#tkTitle").value.trim();
      if (!title) { toast("Введите название задачи"); return; }
      const data = { title: title, desc: $("#tkDesc").value.trim() || "—", who: $("#tkWho").value, due: $("#tkDue").value || today(), priority: $("#tkPrio").value, status: $("#tkStatus").value, boardId: state.taskBoardId };
      try {
        if (task) { await dbUpdate("tasks", task.id, data); Object.assign(task, data); }
        else { await dbInsert("tasks", data); }
        closeModal(); render(); toast(task ? "Задача обновлена" : "Задача добавлена");
      } catch (e) { toast("Ошибка сохранения: " + (e.message || e)); }
    };
  }

  /* ------------ Modal & forms ------------ */
  function openModal(title, body, foot) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = body;
    $("#modalFoot").innerHTML = foot || "";
    $("#modalWrap").classList.remove("hidden");
    $$("[data-close-modal]", $("#modalWrap")).forEach(function (b) { b.onclick = closeModal; });
  }
  function closeModal() { $("#modalWrap").classList.add("hidden"); }

  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.add("hidden"); }, 2600);
  }

  function openForm(key, id) {
    const cfg = SECTIONS[key];
    const isEdit = id != null;
    const row = isEdit ? cfg.rows().find(function (r) { return r.id === id; }) : null;
    let html = "";
    const fields = cfg.form || [];
    // two-column layout for long forms
    html += '<div class="' + (fields.length > 3 ? "grid-2" : "") + '">';
    fields.forEach(function (f) {
      let val = row ? (row[f.k] == null ? "" : row[f.k]) : "";
      if (row && cfg.editValue) { const ev = cfg.editValue(row, f.k); if (ev !== undefined) val = ev; }
      if (row && f.virtual) {
        if (f.k === "sendDate") val = row.status === "Запланировано" ? String(row.sentDate || "").slice(0, 10) : "";
        else if (f.k === "sendTime") val = row.status === "Запланировано" ? String(row.sentDate || "").slice(11, 16) : "";
      }
      let ctrl = "";
      if (f.type === "select") {
        ctrl = '<select data-f="' + f.k + '">' + (typeof f.opts === "function" ? f.opts() : f.opts || []).map(function (o) {
          const ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o;
          return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? " selected" : "") + ">" + esc(ol) + "</option>";
        }).join("") + "</select>";
      } else if (f.type === "textarea") {
        ctrl = '<textarea data-f="' + f.k + '">' + esc(val) + "</textarea>";
      } else {
        let t = f.type || "text"; let inputVal = val;
        if (f.type === "date" && val && String(val).indexOf(".") !== -1) { const p = String(val).split("."); inputVal = p[2] + "-" + p[1] + "-" + p[0]; }
        if (f.type === "time" && val === "—") inputVal = "";
        ctrl = '<input type="' + t + '" data-f="' + f.k + '" value="' + esc(inputVal) + '">';
      }
      html += '<div class="field"><label>' + esc(f.l) + (f.req ? ' <span style="color:var(--bad)">*</span>' : "") + "</label>" + ctrl + "</div>";
    });
    html += "</div>";
    openModal((isEdit ? "Изменить: " : "Добавить: ") + cfg.title, html,
      '<button class="btn" data-close-modal>Отмена</button><button class="btn primary" id="formSave">Сохранить</button>');
    $("#formSave").onclick = async function () {
      const form = {}, data = {};
      fields.forEach(function (f) {
        const el = $('[data-f="' + f.k + '"]', $("#modalBody"));
        let v = el ? el.value : "";
        if (f.type === "number") v = v === "" ? 0 : Number(v);
        if (f.type === "date" && v && v.indexOf("-") !== -1) { const p = v.split("-"); v = p[2] + "." + p[1] + "." + p[0]; }
        if (f.type === "time" && !v) v = "—";
        if (f.k === "financial" || f.virtual) { form[f.k] = v; return; }
        form[f.k] = v; data[f.k] = v;
        if (f.req && !String(v).trim()) { form.__err = f.l; }
      });
      if (form.__err) { toast("Заполните поле: " + form.__err); return; }
      const table = tableOf(key);
      const btn = this; btn.disabled = true;
      let smsPlanned = false;
      try {
        if (isEdit && row) {
          const before = Object.assign({}, row);
          Object.assign(row, data);
          if (cfg.beforeSave) cfg.beforeSave(row, form);
          await dbUpdate(table, row.id, row);
          if (cfg.afterSave) await cfg.afterSave(row, before);
        } else {
          const nextId = Math.max(0, ...cfg.rows().map(function (r) { return r.id; })) + 1;
          const base = cfg.defaults ? cfg.defaults(nextId) : {};
          const nr = Object.assign({}, base, data);
          if (cfg.beforeSave) cfg.beforeSave(nr, form);
          const saved = await dbInsert(table, nr);
          if (cfg.afterSave) await cfg.afterSave(saved, null);
          if (key === "sms") {
            if (saved.status === "Запланировано") smsPlanned = true;
            else sendSmsRow(saved);
          }
        }
        closeModal(); render();
        toast(smsPlanned ? "СМС запланирована" : (isEdit ? "Изменения сохранены" : "Запись добавлена"));
      } catch (e) {
        console.error(e); toast("Ошибка сохранения: " + (e.message || e));
      } finally { btn.disabled = false; }
    };
  }

  async function sendSmsRow(row) {
    if (!SB) { toast("Демо-режим: СМС не отправлена"); return; }
    render();
    try {
      await sendSmsViaGateway(row);
      row.status = "Отправлен"; row.sentDate = nowTime();
      toast("СМС отправлена на " + row.phone);
    } catch (e) {
      row.status = "Ошибка при отправке";
      toast("СМС не отправлена: " + (e.message || e));
    }
    try { await dbUpdate("sms", row.id, { status: row.status, sentDate: row.sentDate }); } catch (e) { console.error(e); }
    render();
  }

  /* Запланированные СМС и СМС с днём рождения создаёт и отправляет только сервер
     (Edge Function birthday-sms по cron каждые 5 минут). Браузер их не отправляет,
     иначе при открытом сайте одна СМС уходила бы дважды. */

  function openStudentCard(row) {
    const group = DB.groups.find(function (g) { return g.code === row.groupId; });
    const values = [
      ["\u0424\u0418\u041e", row.fio], ["ID", row.code], ["\u0414\u0430\u0442\u0430 \u0440\u043e\u0436\u0434\u0435\u043d\u0438\u044f", row.dob],
      ["\u0422\u0435\u043b\u0435\u0444\u043e\u043d", row.phone], ["\u041e\u043f\u0435\u043a\u0443\u043d", row.guardian],
      ["\u0422\u0435\u043b\u0435\u0444\u043e\u043d \u043e\u043f\u0435\u043a\u0443\u043d\u0430", row.guardianPhone],
      ["\u0413\u0440\u0443\u043f\u043f\u0430", group ? group.name : ""], ["\u0421\u0442\u0430\u0442\u0443\u0441", row.status],
      ["\u0414\u0430\u0442\u0430 \u0440\u0435\u0433\u0438\u0441\u0442\u0440.", row.regDate],
      ["\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043e\u0432\u0430\u043b", row.registeredBy], ["\u0411\u0430\u043b\u0430\u043d\u0441", money(row.balance)]
    ].filter(function (item) { return item[1] !== undefined && item[1] !== null && item[1] !== ""; });
    openModal("\u041a\u0430\u0440\u0442\u043e\u0447\u043a\u0430 \u0441\u0442\u0443\u0434\u0435\u043d\u0442\u0430",
      '<div class="student-card-details">' + values.map(function (item) { return '<div><b>' + esc(item[0]) + '</b><span>' + esc(item[1]) + '</span></div>'; }).join("") + '</div>',
      '<button class="btn" data-close-modal>\u0417\u0430\u043a\u0440\u044b\u0442\u044c</button>');
  }

  function confirmDelete(key, id) {
    const cfg = SECTIONS[key];
    const rows = cfg.rows();
    const row = rows.find(function (r) { return r.id === id; });
    if (!row) return;
    openModal("Удалить запись?", '<p style="margin:0">Вы действительно хотите удалить запись <b>' + esc(row.name || row.fio || row.code || ("#" + id)) + "</b>? Это действие нельзя отменить.</p>",
      '<button class="btn" data-close-modal>Отмена</button><button class="btn danger" id="delYes">Удалить</button>');
    $("#delYes").onclick = async function () {
      try {
        await dbDelete(tableOf(key), id);
        const i = rows.indexOf(row); if (i > -1) rows.splice(i, 1);
        if (cfg.afterDelete) await cfg.afterDelete(row);
        closeModal(); render(); toast("Запись удалена");
      } catch (e) { toast("Ошибка удаления: " + (e.message || e)); }
    };
  }

  function bindProfile() {
    const form = $("#profileForm");
    if (!form) return;
    form.onsubmit = async function (e) {
      e.preventDefault();
      const p1 = $("#pfPass1").value, p2 = $("#pfPass2").value;
      if (p1 || p2) { if (p1.length < 6) { toast("Пароль слишком короткий (минимум 6 символов)"); return; } if (p1 !== p2) { toast("Пароли не совпадают"); return; } }
      const next = {
        last: $("#pfLast").value.trim(), first: $("#pfFirst").value.trim(), sur: $("#pfSur").value.trim(),
        gender: $("#pfGender").value, email: $("#pfEmail").value.trim(), phone: $("#pfPhone").value.trim()
      };
      if (SB) {
        const patch = { email: next.email, data: { first: next.first, last: next.last, sur: next.sur, gender: next.gender, phone: next.phone, role: state.user.role } };
        const r1 = await SB.auth.updateUser(patch);
        if (r1.error) { toast("Ошибка сохранения: " + r1.error.message); return; }
        if (p1) { const r2 = await SB.auth.updateUser({ password: p1 }); if (r2.error) { toast("Ошибка пароля: " + r2.error.message); return; } }
      }
      Object.assign(state.user, next, { login: next.email || state.user.login });
      paintUser();
      render(); toast("Профиль сохранён");
    };
  }

  /* ------------ Navigation & global ------------ */
  function go(key) {
    if (!key) return;
    state.section = key; state.filters = {}; state.query = ""; state.localQuery = ""; state.page = 0; state.sort = null;
    if (key !== "tasks") state.taskBoardId = null;
    closeModal(); closeDropdowns(); closeSidebar();
    location.hash = "#/" + key;
    render();
    window.scrollTo(0, 0);
  }
  function closeDropdowns() { $$(".drop-menu").forEach(function (m) { m.classList.remove("open"); }); }
  function closeSidebar() { $("#sidebar").classList.remove("open"); $("#overlay").classList.remove("show"); }

  document.addEventListener("click", function (e) {
    const goEl = e.target.closest("[data-go]");
    if (goEl) { e.preventDefault(); go(goEl.dataset.go); }
    if (!e.target.closest(".dropdown")) closeDropdowns();
  });

  function paintUser() {
    const u = state.user;
    const nm = (u.last + " " + u.first).trim() || u.email || "Пользователь";
    $(".side-user-info b").textContent = nm;
    $(".side-user-info span").textContent = u.role || "";
    $(".avatar").textContent = ((u.first || "")[0] || "") + ((u.last || "")[0] || "");
    $(".top-user").textContent = nm + " ▾";
  }
  function applyUser(authUser) {
    const m = authUser.user_metadata || {};
    state.user = {
      first: m.first || "", last: m.last || "", sur: m.sur || "", gender: m.gender || "М",
      email: authUser.email || "", phone: m.phone || "", login: authUser.email || "", role: m.role || "Администратор"
    };
    paintUser();
  }

  function initApp() {
    renderMenus();
    $("#menuBtn").onclick = function () { $("#sidebar").classList.toggle("open"); $("#overlay").classList.toggle("show"); };
    const gs = $("#globalSearch");
    if (gs) gs.addEventListener("keydown", function (e) { if (e.key === "Enter") { state.section = "students"; state.query = gs.value.trim(); state.localQuery = ""; state.page = 0; render(); } });
    $("#overlay").onclick = closeSidebar;
    $("#btnNotif").onclick = function (e) { e.stopPropagation(); const m = $("#notifMenu"); const open = m.classList.contains("open"); closeDropdowns(); m.classList.toggle("open", !open); };
    $("#btnMsg").onclick = function (e) { e.stopPropagation(); const m = $("#msgMenu"); const open = m.classList.contains("open"); closeDropdowns(); m.classList.toggle("open", !open); };
    $("#btnUser").onclick = function (e) { e.stopPropagation(); const m = $("#userMenu"); const open = m.classList.contains("open"); closeDropdowns(); m.classList.toggle("open", !open); };
    $("#logoutBtn").onclick = async function () {
      localStorage.removeItem("ilmcrm.auth");
      if (SB) { try { await SB.auth.signOut(); } catch (e) { console.error(e); } }
      $("#app").classList.add("hidden"); $("#login").classList.remove("hidden");
    };
    $("#modalClose").onclick = closeModal;
    $("#modalWrap").onclick = function (e) { if (e.target === $("#modalWrap")) closeModal(); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); closeDropdowns(); } });

    const hash = (location.hash || "").replace(/^#\/?/, "");
    if (hash && (hash === "home" || hash === "profile" || hash === "schedule" || hash === "tasks" || hash === "statistics" || hash === "graphics" || hash === "reports" || hash === "stock" || SECTIONS[hash])) state.section = hash;
    if (SB) {
      SB.auth.onAuthStateChange(function (ev) {
        if (ev === "SIGNED_OUT") { $("#app").classList.add("hidden"); $("#login").classList.remove("hidden"); }
        if (ev === "PASSWORD_RECOVERY") {
          $("#loginForm").classList.add("hidden");
          $("#recoveryForm").classList.remove("hidden");
        }
      });
      $("#loginHint").textContent = "Войдите с E-mail и паролем вашей учётной записи";
      SB.auth.getSession().then(async function (r) {
        if (r.data && r.data.session) {
          applyUser(r.data.session.user);
          try { await loadAll(); showApp(); } catch (e) { console.error(e); $("#loginErr").textContent = "Ошибка загрузки данных: " + (e.message || e); }
        }
      });
    } else if (localStorage.getItem("ilmcrm.auth")) { showApp(); }
  }
  $("#recoveryForm").onsubmit = async function (e) {
    e.preventDefault();
    const err = $("#recoveryErr");
    const password = $("#recoveryPass").value;
    if (password.length < 8) { err.textContent = "Пароль должен содержать не менее 8 символов"; return; }
    if (password !== $("#recoveryPassConfirm").value) { err.textContent = "Пароли не совпадают"; return; }
    const button = this.querySelector("button[type=submit]");
    button.disabled = true; err.textContent = "";
    try {
      const result = await SB.auth.updateUser({ password });
      if (result.error) throw result.error;
      await SB.auth.signOut();
      $("#recoveryForm").classList.add("hidden");
      $("#loginForm").classList.remove("hidden");
      $("#loginErr").textContent = "Пароль сохранён. Войдите с новым паролем.";
    } catch (error) {
      err.textContent = "Не удалось сохранить пароль. Запросите новую ссылку восстановления.";
      console.error("Password recovery failed", error);
    } finally { button.disabled = false; }
  };

  function showApp() {
    $("#login").classList.add("hidden");
    $("#app").classList.remove("hidden");
    render();
  }
  function loginShake() {
    const card = $("#loginForm");
    if (!card) return;
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  }
  function loginSuccess(done) {
    const screen = $("#login"), card = $("#loginForm");
    if (!screen || !card) { done(); return; }
    const ok = document.createElement("div");
    ok.className = "login-ok";
    ok.innerHTML = '<div class="login-ok-circle">✓</div>';
    screen.appendChild(ok);
    card.classList.add("success");
    setTimeout(function () {
      done();
      try { ok.remove(); } catch (e) {}
      card.classList.remove("success");
    }, 850);
  }

  $("#loginForm").onsubmit = async function (e) {
    e.preventDefault();
    const u = $("#loginUser").value.trim(), p = $("#loginPass").value;
    const err = $("#loginErr"); err.textContent = "";
    if (!u || !p) { err.textContent = "Введите логин и пароль"; loginShake(); return; }
    if (SB) {
      const btn = this.querySelector("button[type=submit]");
      btn.disabled = true; btn.textContent = "Вход…";
      try {
        const r = await SB.auth.signInWithPassword({ email: u, password: p });
        if (r.error) { err.textContent = "Неверный E-mail или пароль"; loginShake(); return; }
        applyUser(r.data.user);
        await loadAll();
        loginSuccess(showApp);
      } catch (ex) {
        err.textContent = "Ошибка подключения: " + (ex.message || ex); loginShake();
      } finally { btn.disabled = false; btn.textContent = "Вход"; }
      return;
    }
    if (p.length < 3) { err.textContent = "Неверный логин или пароль"; loginShake(); return; }
    localStorage.setItem("ilmcrm.auth", "1");
    loginSuccess(showApp);
  };

  /* ------------ Тёмный режим ------------ */
  const THEME_KEY = "ilmcrm.theme";
  function applyTheme(dark) {
    document.body.classList.toggle("dark", !!dark);
    const b = $("#themeBtn");
    if (b) { b.textContent = dark ? "☀️" : "🌙"; b.title = dark ? "Светлый режим" : "Тёмный режим"; b.setAttribute("aria-label", b.title); }
  }
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
  applyTheme(savedTheme === "dark");
  const themeBtn = $("#themeBtn");
  if (themeBtn) themeBtn.onclick = function () {
    const dark = !document.body.classList.contains("dark");
    applyTheme(dark);
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  };

  initApp();
})();
