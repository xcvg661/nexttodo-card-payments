import type { Json, PluginOp } from "@nexttodo/plugin";

/** One credit card. `id` is fixed when it is added, so a reminder is written once under that id.
 * `paid` is the payment date already settled, `YYYY-MM-DD`; the next one starts on its own. */
/** `order` is the place chosen by hand. A paid card keeps it, and returns there once the next payment is open. */
/** `due` says whether the payment day is in the statement's own month or the month after it. */
export type Card = {
  id: string;
  name: string;
  statement: number;
  payment: number;
  note: string;
  paid?: string;
  order?: number;
  due?: "same" | "next";
  /** Shown on the Next panel. Missing means yes. */
  showNext?: boolean;
  /** A repeating task on the calendar. Missing means yes. */
  showCalendar?: boolean;
  /** Missing means the global reminder settings. */
  remind?: "global" | "custom";
  hour?: number;
  minute?: number;
  ahead?: number;
  within?: number;
};

/** `manual` keeps the chosen order. `due` follows the days left, forwards or backwards. */
export type SortMode = "manual" | "due";
export type Settings = {
  hour: number;
  minute: number;
  ahead: number;
  sort: SortMode;
  reverse: boolean;
  /** A card shows on Next when at most this many days are left. */
  within: number;
  /** Folder that holds the calendar tasks. */
  folder?: string;
};

export const LIMITS = {
  hour: { min: 0, max: 23, default: 9 },
  minute: { min: 0, max: 59, default: 0 },
  ahead: { min: 0, max: 15, default: 1 },
  within: { min: 0, max: 31, default: 7 },
};

const TEXT = {
  zh: {
    add: "添加信用卡",
    empty: "还没有信用卡",
    emptySub: "记下账单日和还款日，到点提醒",
    name: "名称",
    namePlaceholder: "如：招商银行",
    statement: "账单日",
    payment: "还款日",
    note: "备注",
    notePlaceholder: "选填",
    save: "保存",
    cancel: "取消",
    edit: "编辑",
    remove: "删除",
    removeAsk: (name: string) => `删除“${name}”？`,
    day: (n: number) => `${n} 日`,
    statementShort: "账单",
    paymentShort: "还款",
    dueSameShort: "当月",
    dueNextShort: "下个月",
    metaBill: (day: number) => `每月 ${day} 日出账`,
    metaPaySame: (day: number) => `当月 ${day} 日还款`,
    metaPayNext: (day: number) => `下个月 ${day} 日还款`,
    dueHint: "还款日若在出账日的下一个月，选「下个月还款」",
    today: "今天还款",
    tomorrow: "明天还款",
    left: (n: number) => `还剩 ${n} 天`,
    overdue: (n: number) => `已过 ${n} 天`,
    statementToday: "今天出账",
    statementLeft: (n: number) => `${n} 天后出账`,
    settled: "已还完款",
    undo: "撤销已还",
    time: "提醒时间",
    timeSub: "临近还款和还款当天，不出账日",
    ahead: "提前提醒",
    aheadSub: "大于 0 时只在这一天提醒，0 是不提醒",
    addCard: "信用卡",
    addDebt: "债务",
    debtName: "名字",
    debtNamePlaceholder: "如：张三",
    debtWay: "哪一种",
    debtIn: "借入",
    debtOut: "借出",
    debtOpened: "产生日期",
    debtDue: "约定还款",
    remindMode: "提醒方式",
    remindGlobal: "根据全局",
    remindCustom: "根据自定义",
    showEarly: "提前显示",
    debtDate: "日期",
    debtAmount: "金额",
    debtPay: "还款日",
    debtCollect: "收款日",
    yuan: "元",
    billLine: (statement: number, payment: number) => `出账日：${statement}日  还款日：${payment}日`,
    debtLine: (kind: string, date: string, amount: string) => `${kind}：${date}  ${amount}`,
    days: "天",
    hour: "时",
    minute: "分",
    web: "网页版不能发送通知，提醒只在手机和电脑的 App 里发出。",
    statementTitle: "信用卡出账",
    statementBody: (name: string, day: number) => `${name} 今天出账，${day} 日还款`,
    soonTitle: "信用卡即将还款",
    soonBody: (name: string, days: number) => days === 1 ? `${name} 明天还款` : `${name} 还有 ${days} 天还款`,
    dueTitle: "信用卡今天还款",
    dueBody: (name: string) => `${name} 今天还款`,
    needName: "请填写信用卡名称",
    saved: "已保存",
    unsaved: "有未保存的修改，点“保存”后才生效",
    tooFast: "改得太快了，等一分钟再点保存",
    sort: "排序",
    sortDone: "完成",
    up: "上移",
    down: "下移",
    sortHint: "未还款的可以调整顺序，已还完的仍排在最后",
    sortMode: "排序方式",
    sortManual: "自定义排序",
    sortDue: "按还款日",
    sortSoon: "近的在前",
    sortLater: "远的在前",
    sortReverse: "倒序",
    sortForward: "正序",
    dueMonth: "哪个月还款",
    dueSame: "当月还款",
    dueNext: "下个月还款",
    within: "接下来提前显示",
    withinSub: "还剩这么多天，或已经过了还款日，才出现",
    calendar: "日历",
    nextList: "接下来",
    picks: "显示哪些卡",
    picksSub: "日历里是每月重复的事项，文件夹叫「信用卡还款」",
    folder: "信用卡还款",
    payTitle: (name: string) => `${name}还款`,
    debtTitle: (name: string, way: string, amount: string) => `${name}${way} ${amount}`,
    monthDay: (date: string) => { const [, month, day] = date.split("-"); return `${Number(month)}月${Number(day)}日`; },
    noneSoon: "这几天没有要还的卡",
  },
  en: {
    add: "Add a card",
    empty: "No cards yet",
    emptySub: "Keep the statement and payment days, and get reminded",
    name: "Name",
    namePlaceholder: "For example, Visa",
    statement: "Statement day",
    payment: "Payment day",
    note: "Note",
    notePlaceholder: "Optional",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    remove: "Delete",
    removeAsk: (name: string) => `Delete “${name}”?`,
    day: (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`),
    statementShort: "Stmt",
    paymentShort: "Due",
    dueSameShort: "same",
    dueNextShort: "next month",
    metaBill: (day: number) => `Statement on the ${day}`,
    metaPaySame: (day: number) => `Pay on the ${day}, same month`,
    metaPayNext: (day: number) => `Pay on the ${day}, next month`,
    dueHint: "Choose “Next month” when the payment day is in the month after the statement",
    today: "Due today",
    tomorrow: "Due tomorrow",
    left: (n: number) => (n === 1 ? "1 day left" : `${n} days left`),
    overdue: (n: number) => (n === 1 ? "1 day past" : `${n} days past`),
    statementToday: "Statement today",
    statementLeft: (n: number) => (n === 1 ? "Statement in 1 day" : `Statement in ${n} days`),
    settled: "Paid",
    undo: "Undo paid",
    time: "Reminder time",
    timeSub: "Ahead of payment and on the payment day, not on the statement day",
    ahead: "Remind ahead",
    aheadSub: "Only that day when above 0; 0 means no reminder",
    addCard: "Card",
    addDebt: "Debt",
    debtName: "Name",
    debtNamePlaceholder: "For example, Alex",
    debtWay: "Which",
    debtIn: "Borrowed",
    debtOut: "Lent",
    debtOpened: "Started",
    debtDue: "Agreed date",
    remindMode: "Reminders",
    remindGlobal: "Use the global ones",
    remindCustom: "Custom",
    showEarly: "Show early",
    debtDate: "Date",
    debtAmount: "Amount",
    debtPay: "Pay on",
    debtCollect: "Collect on",
    yuan: "",
    billLine: (statement: number, payment: number) => `Statement: ${statement}  Due: ${payment}`,
    debtLine: (kind: string, date: string, amount: string) => `${kind}: ${date}  ${amount}`,
    days: "days",
    hour: "Hour",
    minute: "Minute",
    web: "The web app cannot send notifications. Reminders come from the phone and desktop apps.",
    statementTitle: "Card statement",
    statementBody: (name: string, day: number) => `${name} statements today, due on the ${day === 1 ? "1st" : day === 2 ? "2nd" : day === 3 ? "3rd" : `${day}th`}`,
    soonTitle: "Card payment coming",
    soonBody: (name: string, days: number) => days === 1 ? `${name} is due tomorrow` : `${name} is due in ${days} days`,
    dueTitle: "Card payment today",
    dueBody: (name: string) => `${name} is due today`,
    needName: "Enter the card's name",
    saved: "Saved",
    unsaved: "Unsaved changes — tap Save to apply",
    tooFast: "Too fast. Wait a minute and tap Save again",
    sort: "Sort",
    sortDone: "Done",
    up: "Up",
    down: "Down",
    sortHint: "Reorder the cards that are not paid. Paid ones stay at the end",
    sortMode: "Order",
    sortManual: "Custom order",
    sortDue: "By payment day",
    sortSoon: "Soonest first",
    sortLater: "Latest first",
    sortReverse: "Descending",
    sortForward: "Ascending",
    dueMonth: "Which month",
    dueSame: "Same month",
    dueNext: "Next month",
    within: "Show on Next",
    withinSub: "Only once this many days are left, or the payment day has passed",
    calendar: "Calendar",
    nextList: "Next",
    picks: "Which cards",
    picksSub: "The calendar gets a repeating task for each card, in the folder “Card payments”",
    folder: "Card payments",
    payTitle: (name: string) => `${name} payment`,
    debtTitle: (name: string, way: string, amount: string) => `${name} ${way} ${amount}`,
    monthDay: (date: string) => date,
    noneSoon: "Nothing due in this window",
  },
};

export const say = () => TEXT[nt.context.language];

const isRecord = (value: unknown): value is { [key: string]: Json } => typeof value === "object" && value !== null && !Array.isArray(value);
const day = (value: Json | undefined) => (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 31 ? value : undefined);

type Own = { remind?: "global" | "custom"; hour?: number; minute?: number; ahead?: number; within?: number };

function limited(key: "hour" | "minute" | "ahead" | "within", value: Json | undefined) {
  const { min, max } = LIMITS[key];
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : undefined;
}

function ownOf(value: { [key: string]: Json }): Own {
  if (value.remind !== "custom") return {};
  return { remind: "custom", hour: limited("hour", value.hour), minute: limited("minute", value.minute), ahead: limited("ahead", value.ahead), within: limited("within", value.within) };
}

function writeOwn<T extends Own>(next: T, item: Own) {
  if (item.remind !== "custom") return;
  next.remind = "custom";
  if (typeof item.hour === "number") next.hour = item.hour;
  if (typeof item.minute === "number") next.minute = item.minute;
  if (typeof item.ahead === "number") next.ahead = item.ahead;
  if (typeof item.within === "number") next.within = item.within;
}

/** Global reminder settings, unless this card or debt has its own. */
export function clockOf(item: Own) {
  if (item.remind !== "custom") return { hour: state.settings.hour, minute: state.settings.minute, ahead: state.settings.ahead, within: state.settings.within };
  return {
    hour: item.hour ?? state.settings.hour,
    minute: item.minute ?? state.settings.minute,
    ahead: item.ahead ?? state.settings.ahead,
    within: item.within ?? state.settings.within,
  };
}

export function cardOf(value: Json | undefined): Card | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string") return;
  const statement = day(value.statement);
  const payment = day(value.payment);
  if (!statement || !payment) return;
  const paid = typeof value.paid === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.paid) ? value.paid : undefined;
  const order = typeof value.order === "number" && Number.isInteger(value.order) ? value.order : undefined;
  const due = value.due === "same" || value.due === "next" ? value.due : undefined;
  const showNext = typeof value.showNext === "boolean" ? value.showNext : undefined;
  const showCalendar = typeof value.showCalendar === "boolean" ? value.showCalendar : undefined;
  const own = ownOf(value);
  return { id: value.id, name: value.name, statement, payment, note: typeof value.note === "string" ? value.note : "", paid, order, due, showNext, showCalendar, ...own };
}

/** JSON for storage: omitted fields stay at their default, and `undefined` is not written. */
export function cardJson(card: Card): Card {
  const next: Card = { id: card.id, name: card.name, statement: card.statement, payment: card.payment, note: card.note };
  if (card.paid) next.paid = card.paid;
  if (typeof card.order === "number") next.order = card.order;
  if (card.due) next.due = card.due;
  if (card.showNext === false) next.showNext = false;
  if (card.showCalendar === false) next.showCalendar = false;
  writeOwn(next, card);
  return next;
}

export function settingsOf(value: unknown): Settings {
  const given = isRecord(value) ? value : {};
  const one = (key: "hour" | "minute" | "ahead" | "within") => {
    const { min, max, default: none } = LIMITS[key];
    const found = given[key];
    return typeof found === "number" && Number.isInteger(found) && found >= min && found <= max ? found : none;
  };
  const sort = given.sort === "due" ? "due" : "manual";
  const folder = typeof given.folder === "string" && given.folder.length > 0 ? given.folder : undefined;
  return { hour: one("hour"), minute: one("minute"), ahead: one("ahead"), within: one("within"), sort, reverse: given.reverse === true, folder };
}

/** Money owed once, on one date. `in` is money to pay; `out` is money to collect. */
export type Debt = {
  id: string;
  name: string;
  way: "in" | "out";
  date: string;
  /** When the debt began. Missing on older records means the same as `date`. */
  opened: string;
  amount: number;
  remind?: "global" | "custom";
  hour?: number;
  minute?: number;
  ahead?: number;
  within?: number;
  note: string;
  paid?: string;
  order?: number;
  showNext?: boolean;
  showCalendar?: boolean;
};

const isDate = (value: Json | undefined): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export function debtOf(value: Json | undefined): Debt | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string" || !isDate(value.date)) return;
  if (typeof value.amount !== "number" || !Number.isFinite(value.amount) || value.amount < 0) return;
  const way = value.way === "out" ? "out" : "in";
  const paid = isDate(value.paid) ? value.paid : undefined;
  const order = typeof value.order === "number" && Number.isInteger(value.order) ? value.order : undefined;
  const showNext = typeof value.showNext === "boolean" ? value.showNext : undefined;
  const showCalendar = typeof value.showCalendar === "boolean" ? value.showCalendar : undefined;
  return { id: value.id, name: value.name, way, date: value.date, opened: isDate(value.opened) ? value.opened : value.date, amount: value.amount, note: typeof value.note === "string" ? value.note : "", paid, order, showNext, showCalendar, ...ownOf(value) };
}

export function debtJson(debt: Debt): Debt {
  const next: Debt = { id: debt.id, name: debt.name, way: debt.way, date: debt.date, opened: debt.opened || debt.date, amount: debt.amount, note: debt.note };
  if (debt.paid) next.paid = debt.paid;
  if (typeof debt.order === "number") next.order = debt.order;
  if (debt.showNext === false) next.showNext = false;
  if (debt.showCalendar === false) next.showCalendar = false;
  writeOwn(next, debt);
  return next;
}

export const debtSettled = (debt: Debt) => debt.paid === debt.date;
export const debtShowsNext = (debt: Debt) => debt.showNext !== false;
export const debtShowsCalendar = (debt: Debt) => debt.showCalendar !== false;

export const state = { cards: [] as Card[], debts: [] as Debt[], settings: settingsOf(undefined) };

/** Reads the cards, the debts and the reminder time. Each one is its own key. */
export async function load() {
  const keys = await nt.storage.keys();
  const cards = (await Promise.all(keys.filter((key) => key.startsWith("card:")).map((key) => nt.storage.get(key)))).flatMap((value) => {
    const card = cardOf(value);
    return card ? [card] : [];
  });
  const debts = (await Promise.all(keys.filter((key) => key.startsWith("debt:")).map((key) => nt.storage.get(key)))).flatMap((value) => {
    const debt = debtOf(value);
    return debt ? [debt] : [];
  });
  state.cards = cards.sort((a, b) => a.name.localeCompare(b.name, nt.context.language));
  state.debts = debts.sort((a, b) => a.name.localeCompare(b.name, nt.context.language));
  state.settings = settingsOf(await nt.storage.get("settings"));
}

/** JSON for storage. `folder` is left out until a calendar folder exists, because `undefined` is not JSON. */
export function settingsJson(settings: Settings) {
  const next: { [key: string]: Json } = {
    hour: settings.hour,
    minute: settings.minute,
    ahead: settings.ahead,
    within: settings.within,
    sort: settings.sort,
    reverse: settings.reverse,
  };
  if (settings.folder) next.folder = settings.folder;
  return next;
}

/** Saves the reminder time and the chosen order. The page hears the change and draws again. */
export async function saveSettings() {
  await nt.storage.set("settings", settingsJson(state.settings));
}

const pad = (value: number) => String(value).padStart(2, "0");
export const dateOf = (year: number, month: number, day: number) => `${year}-${pad(month)}-${pad(day)}`;
export const timeOf = () => `${pad(state.settings.hour)}:${pad(state.settings.minute)}`;

/** The last day a month has, so a 31st in a short month lands on its last day. */
export function lastDay(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

export const today = (now = new Date()) => dateOf(now.getFullYear(), now.getMonth() + 1, now.getDate());

/** A payment day after the statement day can be the same month; otherwise it is the next month. */
export const dueMonth = (card: Card): "same" | "next" => card.due ?? (card.payment > card.statement ? "same" : "next");

function monthDate(year: number, month: number, day: number) {
  const shifted = new Date(year, month - 1, 1);
  return dateOf(shifted.getFullYear(), shifted.getMonth() + 1, Math.min(day, lastDay(shifted.getFullYear(), shifted.getMonth() + 1)));
}

/** The payment date of the bill issued on `statement`. It is always after that day. */
export function paymentFor(card: Card, statement: string) {
  const [year, month] = statement.split("-").map(Number);
  const add = dueMonth(card) === "next" ? 1 : 0;
  let payment = monthDate(year!, month! + add, card.payment);
  if (payment <= statement) payment = monthDate(year!, month! + add + 1, card.payment);
  return payment;
}

/** The bill whose payment is next, and the day it was issued. */
export function cycle(card: Card, now = new Date()) {
  const start = today(now);
  let found: { statement: string; payment: string } | undefined;
  for (let delta = -3; delta <= 3; delta += 1) {
    const base = new Date(now.getFullYear(), now.getMonth() + delta, 1);
    const statement = monthDate(base.getFullYear(), base.getMonth() + 1, card.statement);
    const payment = paymentFor(card, statement);
    if (payment >= start && (!found || payment < found.payment)) found = { statement, payment };
  }
  const statement = monthDate(now.getFullYear(), now.getMonth() + 1, card.statement);
  return found ?? { statement, payment: paymentFor(card, statement) };
}

/** The payment day still ahead. */
export function paymentDate(card: Card, now = new Date()) {
  return cycle(card, now).payment;
}

/** Whether this payment was marked paid. A new month's date no longer matches, so it comes back on its own. */
export const settled = (card: Card, now = new Date()) => card.paid === paymentDate(card, now);
export const showsNext = (card: Card) => card.showNext !== false;
export const showsCalendar = (card: Card) => card.showCalendar !== false;

/** Cards chosen for Next, once the payment is inside the window or already late. */
export function dueSoon(cards: Card[] = state.cards, now = new Date()) {
  return arrange(cards, now).filter((card) => showsNext(card) && !settled(card, now) && daysUntil(paymentDate(card, now), now) <= clockOf(card).within);
}

export function daysUntil(date: string, now = new Date()) {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(year!, month! - 1, day).getTime();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((target - start) / 86_400_000);
}

/** Unpaid cards follow the chosen way to sort. Paid cards always sit after them. */
export function arrange(cards: Card[], now = new Date()) {
  const { sort, reverse } = state.settings;
  const direction = reverse ? -1 : 1;
  const place = (card: Card) => card.order ?? Number.MAX_SAFE_INTEGER;
  const byHand = (a: Card, b: Card) => place(a) - place(b) || a.name.localeCompare(b.name, nt.context.language);
  const byDue = (a: Card, b: Card) => direction * (daysUntil(paymentDate(a, now), now) - daysUntil(paymentDate(b, now), now)) || byHand(a, b);
  const compare = sort === "due" ? byDue : byHand;
  return [...cards].sort((a, b) => Number(settled(a, now)) - Number(settled(b, now)) || compare(a, b));
}

export function statementDate(card: Card, now = new Date()) {
  return cycle(card, now).statement;
}

const atClock = (date: string, hour: number, minute: number) => new Date(`${date}T${pad(hour)}:${pad(minute)}:00`).getTime();

const shift = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() - days);
  return dateOf(next.getFullYear(), next.getMonth() + 1, next.getDate());
};

/** A reminder only when advance days are set, and only on that day. Nothing on the statement day or the payment day. */
export function reminders(card: Card, now = Date.now()) {
  const t = say();
  const when = new Date();
  const clock = clockOf(card);
  if (clock.ahead <= 0 || settled(card, when)) return [];
  const pay = paymentDate(card, when);
  const item = { id: `${card.id}:soon`, at: atClock(shift(pay, clock.ahead), clock.hour, clock.minute), title: t.soonTitle, body: t.soonBody(card.name, clock.ahead) };
  return item.at > now ? [item] : [];
}

/** The same single reminder for a debt, on its one date. */
export function debtReminders(debt: Debt, now = Date.now()) {
  const t = say();
  const clock = clockOf(debt);
  if (clock.ahead <= 0 || debtSettled(debt)) return [];
  const item = { id: `${debt.id}:soon`, at: atClock(shift(debt.date, clock.ahead), clock.hour, clock.minute), title: t.soonTitle, body: t.soonBody(debt.name, clock.ahead) };
  return item.at > now ? [item] : [];
}

/** Days left: theme colour above 7, then the three given colours down to the payment day. */
export function tone(left: number) {
  if (left <= 0) return "tone-due";
  if (left <= 3) return "tone-soon";
  if (left <= 7) return "tone-week";
  return "";
}

async function notify(run: () => Promise<void>) {
  try {
    await run();
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    if (code === "not_found" || code === "unsupported") return;
    throw error;
  }
}

const NOTIFIED_KEY = "notified";
const notified = new Map<string, string>();
let notifiedLoaded = false;

/** The reminders scheduled on this device, persisted so reloading a frame does not reschedule them. */
async function loadNotified() {
  if (notifiedLoaded) return;
  notifiedLoaded = true;
  const value = await nt.storage.get(NOTIFIED_KEY);
  if (!isRecord(value)) return;
  for (const [id, signature] of Object.entries(value)) {
    if (typeof signature === "string") notified.set(id, signature);
  }
}

/** Replaces this device's notifications for these cards. The same time is not written again.
 * An old statement-day reminder, and the single reminder used by 1.4.6, are cancelled once. */
export async function schedule(cards: Card[]) {
  if (!nt.context.can.notify) return;
  await loadNotified();
  let changed = false;
  for (const card of cards) {
    const wanted = new Map(reminders(card).map((item) => [item.id, item]));
    for (const kind of ["soon", "due"]) {
      const id = `${card.id}:${kind}`;
      const item = wanted.get(id);
      const signature = item ? `${item.at}|${item.title}|${item.body}` : "";
      if (notified.get(id) === signature) continue;
      if (!item) await notify(() => nt.notify.cancel(id));
      else await notify(() => nt.notify.schedule(item));
      notified.set(id, signature);
      changed = true;
    }
    for (const kind of ["statement", "next"]) {
      const id = `${card.id}:${kind}`;
      if (notified.has(id)) continue;
      await notify(() => nt.notify.cancel(id));
      notified.set(id, "");
      changed = true;
    }
  }
  for (const debt of state.debts) {
    const wanted = new Map(debtReminders(debt).map((item) => [item.id, item]));
    for (const kind of ["soon", "due"]) {
      const id = `${debt.id}:${kind}`;
      const item = wanted.get(id);
      const signature = item ? `${item.at}|${item.title}|${item.body}` : "";
      if (notified.get(id) === signature) continue;
      if (!item) await notify(() => nt.notify.cancel(id));
      else await notify(() => nt.notify.schedule(item));
      notified.set(id, signature);
      changed = true;
    }
  }
  if (changed) await nt.storage.set(NOTIFIED_KEY, Object.fromEntries(notified));
}

const linkKey = (id: string) => `link:${id}`;
const markedKey = (id: string) => `marked:${id}`;
type ListedTask = Awaited<ReturnType<typeof nt.data>>["tasks"][number];

/** The day a payment may enter Next: `within` days before it, or the payment day itself. */
function windowStart(card: Card, pay: string) {
  return shift(pay, showsNext(card) ? clockOf(card).within : 0);
}

/** The day a calendar task may enter Next: `within` days before the payment, or the payment day itself. */
export function appearOn(card: Card, now = new Date()) {
  return windowStart(card, paymentDate(card, now));
}

type Plan = {
  ops: PluginOp[];
  paid?: string;
  mark?: string;
  unmark?: boolean;
  link?: string;
  unlink?: boolean;
};

/** What one card's calendar task should become. Completing a task in NextTodo marks the card paid.
 * A card already paid completes only the occurrence still open, and never the next month. */
function plan(card: Card, task: ListedTask | undefined, taskId: string | undefined, marked: Json | undefined, home: string): Plan {
  const title = say().payTitle(card.name);
  const effect: Plan = { ops: [] };
  if (!showsCalendar(card)) {
    if (task) effect.ops.push({ op: "task.delete", id: task.id });
    if (taskId) effect.unlink = true;
    return effect;
  }
  const due = paymentDate(card);
  const start = appearOn(card);
  const dueValue = { date: due, repeat: { every: 1, unit: "month" as const, from: "due" as const, days: [card.payment] } };
  if (!task) {
    if (taskId) return effect;
    const id = nt.id();
    effect.ops.push({ op: "task.create", id, title, folder_id: home, description: card.note, start, due: dueValue });
    effect.link = id;
    return effect;
  }
  if (task.id !== taskId) effect.link = task.id;
  const taskDue = task.due?.date.slice(0, 10);
  const ended = task.status === "done" || task.status === "dropped";
  const remembered = marked === due;
  const park = (pay: string) => {
    const startAt = windowStart(card, pay);
    if ((task.start ?? "").slice(0, 10) !== startAt) effect.ops.push({ op: "task.update", id: task.id, start: startAt });
  };
  if (settled(card)) {
    if (!ended && taskDue === due && !remembered && task.due) {
      effect.ops.push({
        op: "task.update",
        id: task.id,
        done: true,
        today: today(),
        occurrence: { due: task.due.date, completions: task.completions?.count ?? 0 },
      });
      effect.mark = due;
    } else if (taskDue !== undefined && taskDue > due) {
      park(taskDue);
      if (!remembered) effect.mark = due;
    } else if (!remembered && ended) effect.mark = due;
  } else if (remembered) {
    if (ended) effect.ops.push({ op: "task.update", id: task.id, done: false });
    else if (taskDue !== due) effect.ops.push({ op: "task.update", id: task.id, due: dueValue, start });
    effect.unmark = true;
  } else if (ended || (taskDue !== undefined && taskDue > due)) {
    effect.paid = due;
    effect.mark = due;
    if (taskDue !== undefined && taskDue > due) park(taskDue);
    return effect;
  } else if (task.due?.repeat?.unit === "month" && task.due.repeat.days?.[0] !== card.payment) {
    effect.ops.push({ op: "task.update", id: task.id, due: dueValue, start });
  } else if ((task.start ?? "").slice(0, 10) !== start) {
    effect.ops.push({ op: "task.update", id: task.id, start });
  }
  if (task.title !== title || task.folder_id !== home || (task.description ?? "") !== card.note) {
    effect.ops.push({ op: "task.update", id: task.id, title, folder_id: home, description: card.note });
  }
  return effect;
}

/** One task for a debt, on its date, without a repeat. Completing it marks the debt settled. */
function planDebt(debt: Debt, task: ListedTask | undefined, taskId: string | undefined, marked: Json | undefined, home: string): Plan {
  const t = say();
  const title = t.debtTitle(debt.name, debt.way === "in" ? t.debtIn : t.debtOut, money(debt.amount));
  const effect: Plan = { ops: [] };
  if (!debtShowsCalendar(debt)) {
    if (task) effect.ops.push({ op: "task.delete", id: task.id });
    if (taskId) effect.unlink = true;
    return effect;
  }
  const due = debt.date;
  const start = shift(due, debtShowsNext(debt) ? clockOf(debt).within : 0);
  const dueValue = { date: due };
  if (!task) {
    if (taskId) return effect;
    const id = nt.id();
    effect.ops.push({ op: "task.create", id, title, folder_id: home, description: debt.note, start, due: dueValue });
    effect.link = id;
    return effect;
  }
  if (task.id !== taskId) effect.link = task.id;
  const ended = task.status === "done" || task.status === "dropped";
  const remembered = marked === due;
  if (debtSettled(debt)) {
    if (!ended && !remembered) {
      effect.ops.push({ op: "task.update", id: task.id, done: true, today: today() });
      effect.mark = due;
    }
  } else if (remembered) {
    if (ended) effect.ops.push({ op: "task.update", id: task.id, done: false });
    effect.unmark = true;
  } else if (ended) {
    effect.paid = due;
    effect.mark = due;
    return effect;
  } else if (task.due?.repeat || task.due?.date.slice(0, 10) !== due || (task.start ?? "").slice(0, 10) !== start) {
    effect.ops.push({ op: "task.update", id: task.id, due: dueValue, start });
  }
  if (task.title !== title || task.folder_id !== home || (task.description ?? "") !== debt.note) {
    effect.ops.push({ op: "task.update", id: task.id, title, folder_id: home, description: debt.note });
  }
  return effect;
}

export function money(amount: number) {
  const text = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return say().yuan ? `${text} ${say().yuan}` : text;
}

let tail: Promise<void> = Promise.resolve();

function enqueue(run: () => Promise<void>) {
  const job = tail.then(run, run);
  tail = job.then(() => undefined, () => undefined);
  return job;
}

/** Keeps one repeating task per card that should be on the calendar. A failure leaves the page usable. */
export function syncCalendar() {
  return enqueue(() => syncCards());
}

/** Syncs one card's calendar task only. Used when that card, and nothing else, changed. */
export function syncCard(card: Card) {
  return enqueue(() => syncCards(card.id));
}

/** Syncs one debt's task only. */
export function syncDebt(debt: Debt) {
  return enqueue(() => syncCards(debt.id));
}

/** Cards and debts that belong on Next, soonest first. */
export function soonItems(now = new Date()) {
  const items: { id: string; name: string; left: number }[] = [];
  for (const card of state.cards) {
    if (!showsNext(card) || settled(card, now)) continue;
    const left = daysUntil(paymentDate(card, now), now);
    if (left <= clockOf(card).within) items.push({ id: card.id, name: card.name, left });
  }
  for (const debt of state.debts) {
    if (!debtShowsNext(debt) || debtSettled(debt)) continue;
    const left = daysUntil(debt.date, now);
    if (left <= clockOf(debt).within) items.push({ id: debt.id, name: debt.name, left });
  }
  return items.sort((a, b) => a.left - b.left || a.name.localeCompare(b.name, nt.context.language));
}

async function syncCards(only?: string) {
  try {
    const { tasks, folders } = await nt.data();
    let folder = state.settings.folder;
    const named = folders.find((item) => item.name === say().folder && item.parent_id === null);
    if (folder === undefined || !folders.some((item) => item.id === folder)) {
      folder = named?.id ?? nt.id();
      if (!named) await nt.apply([{ op: "folder.create", id: folder, name: say().folder }]);
      const stored = settingsOf(await nt.storage.get("settings"));
      state.settings = { ...stored, folder };
      await saveSettings();
    }
    const home = folder;
    const inFolder = tasks.filter((item) => item.folder_id === home);
    const cards = only && !state.cards.some((card) => card.id === only) ? [] : only ? state.cards.filter((card) => card.id === only) : state.cards;
    const debts = only && !state.debts.some((debt) => debt.id === only) ? [] : only ? state.debts.filter((debt) => debt.id === only) : state.debts;
    const pending: PluginOp[] = [];
    const after: { card: Card; plan: Plan }[] = [];
    const debtAfter: { debt: Debt; plan: Plan }[] = [];
    for (const card of cards) {
      const linked = await nt.storage.get(linkKey(card.id));
      const taskId = typeof linked === "string" ? linked : undefined;
      const title = say().payTitle(card.name);
      const sameName = inFolder.filter((item) => item.id === taskId || item.title === title);
      const task = sameName.find((item) => item.id === taskId) ?? sameName[0];
      pending.push(...sameName.filter((item) => item !== task).map((item) => ({ op: "task.delete" as const, id: item.id })));
      const marked = await nt.storage.get(markedKey(card.id));
      const next = plan(card, task, taskId, marked, home);
      pending.push(...next.ops);
      after.push({ card, plan: next });
    }
    for (const debt of debts) {
      const linked = await nt.storage.get(linkKey(debt.id));
      const taskId = typeof linked === "string" ? linked : undefined;
      const title = say().debtTitle(debt.name, debt.way === "in" ? say().debtIn : say().debtOut, money(debt.amount));
      const sameName = inFolder.filter((item) => item.id === taskId || item.title === title);
      const task = sameName.find((item) => item.id === taskId) ?? sameName[0];
      pending.push(...sameName.filter((item) => item !== task).map((item) => ({ op: "task.delete" as const, id: item.id })));
      const marked = await nt.storage.get(markedKey(debt.id));
      const next = planDebt(debt, task, taskId, marked, home);
      pending.push(...next.ops);
      debtAfter.push({ debt, plan: next });
    }
    const finished = pending.some((op) => op.op === "task.update" && op.done === true);
    if (pending.length) await nt.apply(pending);
    for (const { card, plan: next } of after) {
      if (next.unlink) await nt.storage.remove(linkKey(card.id));
      if (next.link) await nt.storage.set(linkKey(card.id), next.link);
      if (next.paid) await nt.storage.set(`card:${card.id}`, cardJson({ ...card, paid: next.paid }));
      if (next.mark) await nt.storage.set(markedKey(card.id), next.mark);
      if (next.unmark) await nt.storage.remove(markedKey(card.id));
    }
    for (const { debt, plan: next } of debtAfter) {
      if (next.unlink) await nt.storage.remove(linkKey(debt.id));
      if (next.link) await nt.storage.set(linkKey(debt.id), next.link);
      if (next.paid) await nt.storage.set(`debt:${debt.id}`, debtJson({ ...debt, paid: next.paid }));
      if (next.mark) await nt.storage.set(markedKey(debt.id), next.mark);
      if (next.unmark) await nt.storage.remove(markedKey(debt.id));
    }
    if (finished || after.some((item) => item.plan.paid)) await parkFinished(only, home);
  } catch {
    /* The list is already on screen. A rejected write must not replace it with the error page. */
  }
}

/** After this occurrence is done, keep the next one out of Next until its own window. */
async function parkFinished(only: string | undefined, home: string) {
  await load();
  const { tasks } = await nt.data();
  const open = tasks.filter((item) => item.folder_id === home);
  const follow: PluginOp[] = [];
  for (const card of only ? state.cards.filter((item) => item.id === only) : state.cards) {
    if (!showsCalendar(card) || !settled(card)) continue;
    const linked = await nt.storage.get(linkKey(card.id));
    const taskId = typeof linked === "string" ? linked : undefined;
    const title = say().payTitle(card.name);
    const sameName = open.filter((item) => item.id === taskId || item.title === title);
    const task = sameName.find((item) => item.id === taskId) ?? sameName[0];
    const taskDue = task?.due?.date.slice(0, 10);
    if (!task || !taskDue || taskDue <= paymentDate(card)) continue;
    const startAt = windowStart(card, taskDue);
    if ((task.start ?? "").slice(0, 10) !== startAt) follow.push({ op: "task.update", id: task.id, start: startAt });
  }
  if (follow.length) await nt.apply(follow);
}

/** Removes the calendar task of a card that is itself being deleted. */
export async function dropCalendar(card: { id: string }) {
  const linked = await nt.storage.get(linkKey(card.id));
  if (typeof linked === "string") {
    await nt.apply([{ op: "task.delete", id: linked }]);
    await nt.storage.remove(linkKey(card.id));
  }
}
