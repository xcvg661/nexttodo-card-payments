import type { Json } from "@nexttodo/plugin";

/** One credit card. `id` is fixed when it is added, so a reminder is written once under that id.
 * `paid` is the payment date already settled, `YYYY-MM-DD`; the next one starts on its own. */
/** `order` is the place chosen by hand. A paid card keeps it, and returns there once the next payment is open. */
/** `due` says whether the payment day is in the statement's own month or the month after it. */
export type Card = { id: string; name: string; statement: number; payment: number; note: string; paid?: string; order?: number; due?: "same" | "next" };

/** `manual` keeps the chosen order. `due` follows the days left, forwards or backwards. */
export type SortMode = "manual" | "due";
export type Settings = { hour: number; minute: number; ahead: number; sort: SortMode; reverse: boolean };

export const LIMITS = { hour: { min: 0, max: 23, default: 9 }, minute: { min: 0, max: 59, default: 0 }, ahead: { min: 0, max: 15, default: 1 } };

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
    today: "今天还款",
    tomorrow: "明天还款",
    left: (n: number) => `还剩 ${n} 天`,
    overdue: (n: number) => `已过 ${n} 天`,
    statementToday: "今天出账",
    statementLeft: (n: number) => `${n} 天后出账`,
    settled: "已还完款",
    undo: "撤销已还",
    time: "提醒时间",
    timeSub: "出账、临近还款和还款当天",
    ahead: "提前提醒",
    aheadSub: "还款日前几天再提醒一次，0 是不提前",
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
    sort: "排序",
    sortDone: "完成",
    up: "上移",
    down: "下移",
    sortHint: "未还款的可以调整顺序，已还完的仍排在最后",
    sortMode: "排序方式",
    sortManual: "手动排序",
    sortDue: "按还款天数",
    sortReverse: "倒序",
    sortForward: "正序",
    dueMonth: "还款在",
    dueSame: "出账当月",
    dueNext: "出账下月",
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
    today: "Due today",
    tomorrow: "Due tomorrow",
    left: (n: number) => (n === 1 ? "1 day left" : `${n} days left`),
    overdue: (n: number) => (n === 1 ? "1 day past" : `${n} days past`),
    statementToday: "Statement today",
    statementLeft: (n: number) => (n === 1 ? "Statement in 1 day" : `Statement in ${n} days`),
    settled: "Paid",
    undo: "Undo paid",
    time: "Reminder time",
    timeSub: "On the statement day, ahead of payment, and on the payment day",
    ahead: "Remind ahead",
    aheadSub: "How many days before the payment day, 0 for none",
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
    sort: "Sort",
    sortDone: "Done",
    up: "Up",
    down: "Down",
    sortHint: "Reorder the cards that are not paid. Paid ones stay at the end",
    sortMode: "Order",
    sortManual: "Manual",
    sortDue: "Days until payment",
    sortReverse: "Descending",
    sortForward: "Ascending",
    dueMonth: "Pay in",
    dueSame: "Statement month",
    dueNext: "Month after",
  },
};

export const say = () => TEXT[nt.context.language];

const isRecord = (value: Json | undefined): value is { [key: string]: Json } => typeof value === "object" && value !== null && !Array.isArray(value);
const day = (value: Json | undefined) => (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 31 ? value : undefined);

export function cardOf(value: Json | undefined): Card | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string") return;
  const statement = day(value.statement);
  const payment = day(value.payment);
  if (!statement || !payment) return;
  const paid = typeof value.paid === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.paid) ? value.paid : undefined;
  const order = typeof value.order === "number" && Number.isInteger(value.order) ? value.order : undefined;
  const due = value.due === "same" || value.due === "next" ? value.due : undefined;
  return { id: value.id, name: value.name, statement, payment, note: typeof value.note === "string" ? value.note : "", paid, order, due };
}

export function settingsOf(value: Json | undefined): Settings {
  const given = isRecord(value) ? value : {};
  const one = (key: "hour" | "minute" | "ahead") => {
    const { min, max, default: none } = LIMITS[key];
    const found = given[key];
    return typeof found === "number" && Number.isInteger(found) && found >= min && found <= max ? found : none;
  };
  const sort = given.sort === "due" ? "due" : "manual";
  return { hour: one("hour"), minute: one("minute"), ahead: one("ahead"), sort, reverse: given.reverse === true };
}

export const state = { cards: [] as Card[], settings: settingsOf(undefined) };

/** Reads the cards and the reminder time. Each card is its own key, so two devices adding one do not overwrite each other. */
export async function load() {
  const keys = (await nt.storage.keys()).filter((key) => key.startsWith("card:"));
  const cards = (await Promise.all(keys.map((key) => nt.storage.get(key)))).flatMap((value) => {
    const card = cardOf(value);
    return card ? [card] : [];
  });
  state.cards = cards.sort((a, b) => a.name.localeCompare(b.name, nt.context.language));
  state.settings = settingsOf(await nt.storage.get("settings"));
}

/** Saves the reminder time and the chosen order. The page hears the change and draws again. */
export async function saveSettings() {
  await nt.storage.set("settings", state.settings);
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

const at = (date: string) => new Date(`${date}T${timeOf()}:00`).getTime();

const shift = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() - days);
  return dateOf(next.getFullYear(), next.getMonth() + 1, next.getDate());
};

/** The reminders still ahead: the statement day, the chosen number of days before payment, and the day itself.
 * One marked paid has none until its next payment date. */
export function reminders(card: Card, now = Date.now()) {
  const t = say();
  const when = new Date();
  if (settled(card, when)) return [];
  const pay = paymentDate(card, when);
  const ahead = state.settings.ahead;
  const soon = ahead > 0 ? [{ id: `${card.id}:soon`, at: at(shift(pay, ahead)), title: t.soonTitle, body: t.soonBody(card.name, ahead) }] : [];
  return [
    { id: `${card.id}:statement`, at: at(statementDate(card, when)), title: t.statementTitle, body: t.statementBody(card.name, card.payment) },
    ...soon,
    { id: `${card.id}:due`, at: at(pay), title: t.dueTitle, body: t.dueBody(card.name) },
  ].filter((item) => item.at > now);
}

/** Replaces this device's notifications for these cards. The same id moves one already scheduled. */
export async function schedule(cards: Card[]) {
  if (!nt.context.can.notify) return;
  const wanted = new Map(cards.flatMap((card) => reminders(card).map((item) => [item.id, item] as const)));
  const ids = cards.flatMap((card) => [`${card.id}:statement`, `${card.id}:soon`, `${card.id}:due`]);
  for (const id of ids) {
    const item = wanted.get(id);
    if (item) await nt.notify.schedule(item);
    else await nt.notify.cancel(id);
  }
}
