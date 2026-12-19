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
    dueNextShort: "下月",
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
    unsaved: "有未保存的修改，点“保存”后才生效",
    tooFast: "改得太快了，等一分钟再点保存",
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
    within: "接下来提前显示",
    withinSub: "还剩这么多天，或已经过了还款日，才出现",
    calendar: "日历",
    nextList: "接下来",
    picks: "显示哪些卡",
    picksSub: "日历里是每月重复的事项，文件夹叫「信用卡还款」",
    folder: "信用卡还款",
    payTitle: (name: string) => `${name}还款`,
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
    dueNextShort: "next",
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
    unsaved: "Unsaved changes — tap Save to apply",
    tooFast: "Too fast. Wait a minute and tap Save again",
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
    within: "Show on Next",
    withinSub: "Only once this many days are left, or the payment day has passed",
    calendar: "Calendar",
    nextList: "Next",
    picks: "Which cards",
    picksSub: "The calendar gets a repeating task for each card, in the folder “Card payments”",
    folder: "Card payments",
    payTitle: (name: string) => `${name} payment`,
    noneSoon: "Nothing due in this window",
  },
};

export const say = () => TEXT[nt.context.language];

const isRecord = (value: unknown): value is { [key: string]: Json } => typeof value === "object" && value !== null && !Array.isArray(value);
const day = (value: Json | undefined) => (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 31 ? value : undefined);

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
  return { id: value.id, name: value.name, statement, payment, note: typeof value.note === "string" ? value.note : "", paid, order, due, showNext, showCalendar };
}

/** JSON for storage: omitted fields stay at their default, and `undefined` is not written. */
export function cardJson(card: Card): Card {
  const next: Card = { id: card.id, name: card.name, statement: card.statement, payment: card.payment, note: card.note };
  if (card.paid) next.paid = card.paid;
  if (typeof card.order === "number") next.order = card.order;
  if (card.due) next.due = card.due;
  if (card.showNext === false) next.showNext = false;
  if (card.showCalendar === false) next.showCalendar = false;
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
  return arrange(cards, now).filter((card) => showsNext(card) && !settled(card, now) && daysUntil(paymentDate(card, now), now) <= state.settings.within);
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

const at = (date: string) => new Date(`${date}T${timeOf()}:00`).getTime();

const shift = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() - days);
  return dateOf(next.getFullYear(), next.getMonth() + 1, next.getDate());
};

/** The reminders still ahead: the chosen number of days before payment, and the payment day.
 * The statement day is not a reminder. One marked paid has none until its next payment date. */
export function reminders(card: Card, now = Date.now()) {
  const t = say();
  const when = new Date();
  if (settled(card, when)) return [];
  const pay = paymentDate(card, when);
  const ahead = state.settings.ahead;
  const soon = ahead > 0 ? [{ id: `${card.id}:soon`, at: at(shift(pay, ahead)), title: t.soonTitle, body: t.soonBody(card.name, ahead) }] : [];
  return [...soon, { id: `${card.id}:due`, at: at(pay), title: t.dueTitle, body: t.dueBody(card.name) }].filter((item) => item.at > now);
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
  if (changed) await nt.storage.set(NOTIFIED_KEY, Object.fromEntries(notified));
}

const linkKey = (id: string) => `link:${id}`;
const sameDate = (left?: string | null, right?: string) => (left ?? "").slice(0, 10) === (right ?? "");

/** The day a calendar task may enter Next: `within` days before the payment, or the payment day itself. */
export function appearOn(card: Card, now = new Date()) {
  return shift(paymentDate(card, now), showsNext(card) ? state.settings.within : 0);
}

let syncing: Promise<void> | undefined;

/** Keeps one repeating task per card that should be on the calendar. Does nothing when the task already matches. */
export function syncCalendar() {
  syncing ??= syncCalendarOnce().finally(() => {
    syncing = undefined;
  });
  return syncing;
}

async function syncCalendarOnce() {
  const { tasks, folders } = await nt.data();
  let folder = state.settings.folder;
  const named = folders.find((item) => item.name === say().folder && item.parent_id === null);
  const folderOk = folder !== undefined && folders.some((item) => item.id === folder);
  if (!folderOk) {
    folder = named?.id ?? nt.id();
    if (!named) await nt.apply([{ op: "folder.create", id: folder, name: say().folder }]);
    const stored = settingsOf(await nt.storage.get("settings"));
    state.settings = { ...stored, folder };
    await saveSettings();
  }
  const home = folder;
  const inFolder = tasks.filter((item) => item.folder_id === home);
  const pending: PluginOp[] = [];
  const marks: [string, string][] = [];
  const links: [string, string][] = [];
  const unlinks: string[] = [];
  for (const card of state.cards) {
    const linked = await nt.storage.get(linkKey(card.id));
    const taskId = typeof linked === "string" ? linked : undefined;
    const title = say().payTitle(card.name);
    const sameName = inFolder.filter((item) => item.id === taskId || item.title === title);
    const task = sameName.find((item) => item.id === taskId) ?? sameName[0];
    const extras = sameName.filter((item) => item !== task);
    pending.push(...extras.map((item) => ({ op: "task.delete" as const, id: item.id })));
    if (!showsCalendar(card)) {
      if (task) pending.push({ op: "task.delete", id: task.id });
      if (taskId) unlinks.push(linkKey(card.id));
      continue;
    }
    const due = paymentDate(card);
    const start = appearOn(card);
    const wanted = { date: due, repeat: { every: 1, unit: "month" as const, from: "due" as const, days: [card.payment] } };
    const sameDay = (left?: string | null, right?: string) => (left ?? "").slice(0, 10) === (right ?? "");
    if (!task) {
      if (taskId) continue;
      const id = nt.id();
      pending.push({ op: "task.create", id, title, folder_id: home, description: card.note, start, due: wanted });
      links.push([linkKey(card.id), id]);
      continue;
    }
    if (task.id !== taskId) links.push([linkKey(card.id), task.id]);
    const paid = settled(card);
    const markedKey = `marked:${card.id}`;
    const marked = await nt.storage.get(markedKey);
    if (!paid && task.due && task.due.date > due && marked !== due) {
      await nt.storage.set(`card:${card.id}`, cardJson({ ...card, paid: due }));
      continue;
    }
    const ops: PluginOp[] = [];
    if (task.title !== title || task.folder_id !== home || (task.description ?? "") !== card.note) {
      ops.push({ op: "task.update", id: task.id, title, folder_id: home, description: card.note });
    }
    let markPaid = false;
    if (paid) {
      if (task.due?.date === due && marked !== due) {
        ops.push({ op: "task.update", id: task.id, done: true, today: today() });
        markPaid = true;
      }
    } else if (task.due?.repeat?.days?.[0] !== card.payment || task.status === "done") {
      ops.push(task.status === "done" ? { op: "task.update", id: task.id, due: wanted, start, done: false } : { op: "task.update", id: task.id, due: wanted, start });
      if (marked === due) await nt.storage.remove(markedKey);
    } else if (!sameDay(task.start, start)) {
      ops.push({ op: "task.update", id: task.id, start });
    }
    pending.push(...ops);
    if (markPaid) marks.push([markedKey, due]);
  }
  if (pending.length) await nt.apply(pending);
  for (const key of unlinks) await nt.storage.remove(key);
  for (const [key, value] of links) await nt.storage.set(key, value);
  for (const [key, value] of marks) await nt.storage.set(key, value);
}

/** Syncs one card's calendar task only. Used when a single card's switches change. */
export async function syncCard(card: Card) {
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
  const linked = await nt.storage.get(linkKey(card.id));
  const taskId = typeof linked === "string" ? linked : undefined;
  const title = say().payTitle(card.name);
  const inFolder = tasks.filter((item) => item.folder_id === home);
  const sameName = inFolder.filter((item) => item.id === taskId || item.title === title);
  const task = sameName.find((item) => item.id === taskId) ?? sameName[0];
  const extras = sameName.filter((item) => item !== task);
  if (extras.length) await nt.apply(extras.map((item) => ({ op: "task.delete" as const, id: item.id })));

  if (!showsCalendar(card)) {
    if (task) await nt.apply([{ op: "task.delete", id: task.id }]);
    if (taskId) await nt.storage.remove(linkKey(card.id));
    return;
  }
  const due = paymentDate(card);
  const start = appearOn(card);
  const wanted = { date: due, repeat: { every: 1, unit: "month" as const, from: "due" as const, days: [card.payment] } };
  if (!task) {
    if (taskId) await nt.storage.remove(linkKey(card.id));
    const id = nt.id();
    await nt.apply([{ op: "task.create", id, title, folder_id: home, description: card.note, start, due: wanted }]);
    await nt.storage.set(linkKey(card.id), id);
    return;
  }
  if (task.id !== taskId) await nt.storage.set(linkKey(card.id), task.id);

  const paid = settled(card);
  const markedKey = `marked:${card.id}`;
  const marked = await nt.storage.get(markedKey);
  if (!paid && task.due && task.due.date > due && marked !== due) {
    await nt.storage.set(`card:${card.id}`, cardJson({ ...card, paid: due }));
    return;
  }
  const ops: PluginOp[] = [];
  if (task.title !== title || task.folder_id !== home || (task.description ?? "") !== card.note) {
    ops.push({ op: "task.update", id: task.id, title, folder_id: home, description: card.note });
  }
  let markPaid = false;
  if (paid) {
    if (task.due?.date === due && marked !== due) {
      ops.push({ op: "task.update", id: task.id, done: true, today: today() });
      markPaid = true;
    }
  } else if (task.due?.repeat?.days?.[0] !== card.payment || task.status === "done") {
    ops.push(task.status === "done" ? { op: "task.update", id: task.id, due: wanted, start, done: false } : { op: "task.update", id: task.id, due: wanted, start });
    if (marked === due) await nt.storage.remove(markedKey);
  } else if (!sameDate(task.start, start)) {
    ops.push({ op: "task.update", id: task.id, start });
  }
  if (ops.length) await nt.apply(ops);
  if (markPaid) await nt.storage.set(markedKey, due);
}

/** Removes the calendar task of a card that is itself being deleted. */
export async function dropCalendar(card: Card) {
  const linked = await nt.storage.get(linkKey(card.id));
  if (typeof linked === "string") {
    await nt.apply([{ op: "task.delete", id: linked }]);
    await nt.storage.remove(linkKey(card.id));
  }
}
