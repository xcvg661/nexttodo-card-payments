import "./style.css";
import { arrange, cardJson, type Card, daysUntil, dropCalendar, dueMonth, load, paymentDate, say, saveSettings, schedule, settled, state, statementDate, syncCalendar } from "./cards";

const app = document.querySelector<HTMLElement>("#app")!;
let sorting = false;

function field(label: string, control: HTMLElement) {
  const row = document.createElement("label");
  row.className = "field";
  const name = document.createElement("span");
  name.textContent = label;
  row.append(name, control);
  return row;
}

function daysOf(options: [string, string][], value: string) {
  const select = document.createElement("nt-select") as HTMLElement & { value: string };
  select.value = value;
  for (const [optionValue, label] of options) {
    const option = document.createElement("option");
    option.value = optionValue;
    option.textContent = label;
    select.append(option);
  }
  return select;
}

function days(value: number) {
  let current = value;
  const select = document.createElement("nt-select") as HTMLElement & { value: string };
  select.value = String(value);
  for (let day = 1; day <= 31; day += 1) {
    const option = document.createElement("option");
    option.value = String(day);
    option.textContent = say().day(day);
    select.append(option);
  }
  select.addEventListener("change", () => {
    const picked = Number(select.value);
    if (picked >= 1 && picked <= 31) current = picked;
  });
  return { select, read: () => current };
}

function input(value: string, placeholder: string) {
  const box = document.createElement("input");
  box.value = value;
  box.placeholder = placeholder;
  box.maxLength = 40;
  box.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) box.blur();
  });
  return box;
}

function button(text: string, variant: string | undefined, action: () => void) {
  const item = document.createElement("nt-button");
  if (variant) item.setAttribute("variant", variant);
  item.textContent = text;
  item.addEventListener("click", action);
  return item;
}

function form(card: Card | undefined, done: () => void) {
  const t = say();
  const name = input(card?.name ?? "", t.namePlaceholder);
  const statement = days(card?.statement ?? 1);
  const payment = days(card?.payment ?? 20);
  const due = daysOf([["same", t.dueSame], ["next", t.dueNext]], card ? dueMonth(card) : "same");
  const note = input(card?.note ?? "", t.notePlaceholder);
  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(
    button(t.cancel, "text", done),
    ...(card ? [button(t.remove, "danger", () => void remove(card))] : []),
    button(t.save, undefined, () => {
      const title = name.value.trim();
      if (!title) {
        void nt.ui.toast(t.needName);
        return;
      }
      const next: Card = {
        id: card?.id ?? crypto.randomUUID().slice(0, 12),
        name: title,
        statement: statement.read(),
        payment: payment.read(),
        note: note.value.trim(),
        order: card?.order ?? state.cards.reduce((last, item) => Math.max(last, item.order ?? 0), 0) + 1,
        due: due.value === "next" ? "next" : "same",
        showNext: card?.showNext,
        showCalendar: card?.showCalendar,
      };
      const kept = card?.paid;
      if (kept && kept === paymentDate(next)) next.paid = kept;
      void save(next).then(done);
    }),
  );
  const sheet = document.createElement("form");
  sheet.className = "sheet";
  sheet.addEventListener("submit", (event) => event.preventDefault());
  sheet.append(field(t.name, name), field(t.statement, statement.select), field(t.payment, payment.select), field(t.dueMonth, due), field(t.note, note), actions);
  return sheet;
}

async function save(card: Card) {
  try {
    await nt.storage.set(`card:${card.id}`, cardJson(card));
    await schedule([card]);
    synced = false;
    await refresh();
    await nt.ui.toast(say().saved);
  } catch (error) {
    await nt.ui.toast(error instanceof Error ? error.message : say().needName);
  }
}

async function markPaid(card: Card) {
  const due = paymentDate(card);
  const { paid: _paid, ...open } = card;
  const next: Card = settled(card) ? open : { ...card, paid: due };
  try {
    await nt.storage.set(`card:${card.id}`, cardJson(next));
    await schedule([next]);
    await syncCalendar();
    await refresh();
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    await nt.ui.toast(code === "too_fast" ? say().tooFast : error instanceof Error ? error.message : say().needName);
  }
}

async function remove(card: Card) {
  if (!(await nt.ui.confirm(say().removeAsk(card.name)))) return;
  await nt.storage.remove(`card:${card.id}`);
  await dropCalendar(card);
  if (nt.context.can.notify) for (const kind of ["statement", "soon", "due"]) await nt.notify.cancel(`${card.id}:${kind}`);
  await refresh();
}

async function chooseSort(at: HTMLElement) {
  const t = say();
  const chosen = await nt.ui.choose(
    [
      { value: "manual", label: t.sortManual },
      { value: "due", label: t.sortDue },
    ],
    { at, value: state.settings.sort },
  );
  if (chosen !== "manual" && chosen !== "due" || chosen === state.settings.sort) return;
  state.settings = { ...state.settings, sort: chosen };
  sorting = false;
  await saveSettings();
}

async function move(card: Card, step: -1 | 1) {
  const now = new Date();
  const open = arrange(state.cards, now).filter((item) => !settled(item, now));
  const at = open.findIndex((item) => item.id === card.id);
  const other = open[at + step];
  if (at < 0 || !other) return;
  const ranked = open.map((item, index) => ({ ...item, order: item.order ?? index + 1 }));
  const here = ranked[at]!;
  const there = ranked[at + step]!;
  [here.order, there.order] = [there.order, here.order];
  await nt.storage.set(`card:${here.id}`, here);
  await nt.storage.set(`card:${there.id}`, there);
  await refresh();
}

function wallet(card: Card, open: boolean, place: { up: boolean; down: boolean }) {
  const t = say();
  const now = new Date();
  const due = paymentDate(card, now);
  const left = daysUntil(due, now);
  const span = Math.max(1, daysUntil(due, new Date(`${statementDate(card, now)}T00:00:00`)));
  const paid = settled(card, now);
  const article = document.createElement("article");
  article.className = `card${paid ? " paid" : ""}`;
  const mark = document.createElement("div");
  mark.className = "mark";
  mark.textContent = card.name.slice(0, 1);
  const heading = document.createElement("h2");
  heading.textContent = card.name;
  const when = document.createElement("p");
  when.className = "when";
  when.textContent = paid ? t.settled : left === 0 ? t.today : left === 1 ? t.tomorrow : left > 1 ? t.left(left) : t.overdue(-left);
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = `${t.statementShort} ${card.statement} · ${t.paymentShort} ${card.payment} · ${dueMonth(card) === "next" ? t.dueNextShort : t.dueSameShort}${card.note ? ` · ${card.note}` : ""}`;
  const text = document.createElement("div");
  text.className = "text";
  text.append(heading);
  const top = document.createElement("div");
  top.className = "top";
  top.append(mark, text, when);
  const track = document.createElement("div");
  track.className = "track";
  const bar = document.createElement("span");
  bar.style.width = paid || left <= 0 ? "100%" : `${Math.max(4, Math.min(100, Math.round(((span - left) / span) * 100)))}%`;
  if (!paid && left < 0) bar.className = "late";
  track.append(bar);
  const actions = document.createElement("div");
  actions.className = "actions";
  if (sorting && !paid && state.settings.sort === "manual") {
    const up = button(t.up, "text", () => void move(card, -1));
    const down = button(t.down, "text", () => void move(card, 1));
    if (!place.up) up.setAttribute("disabled", "");
    if (!place.down) down.setAttribute("disabled", "");
    actions.append(up, down);
  } else {
    actions.append(
      button(paid ? t.undo : t.settled, "text", () => void markPaid(card)),
      button(t.edit, "text", () => {
        sorting = false;
        draw(card.id);
      }),
    );
  }
  article.append(top, meta, track);
  if (open) article.append(form(card, () => draw()));
  else article.append(actions);
  return article;
}

function draw(editing?: string) {
  const t = say();
  const now = new Date();
  const cards = arrange(state.cards, now);
  const open = cards.filter((card) => !settled(card, now));
  const list = document.createElement("section");
  list.className = "wallet";
  if (!cards.length && !editing) {
    const empty = document.createElement("nt-empty");
    empty.setAttribute("icon", "credit-card");
    empty.textContent = t.empty;
    const sub = document.createElement("span");
    sub.slot = "sub";
    sub.textContent = t.emptySub;
    empty.append(sub);
    list.append(empty);
  } else list.append(...cards.map((card) => wallet(card, card.id === editing, { up: card.id !== open[0]?.id, down: card.id !== open.at(-1)?.id })));
  if (editing === "new") list.append(form(undefined, () => draw()));
  const bar = document.createElement("div");
  bar.className = "bar";
  if (cards.length > 1 && editing !== "new") {
    const mode = button(state.settings.sort === "due" ? t.sortDue : t.sortManual, "text", () => void chooseSort(mode));
    mode.className = "sort";
    bar.append(mode);
    if (state.settings.sort === "manual") {
      const sort = button(sorting ? t.sortDone : t.sort, "text", () => {
        sorting = !sorting;
        draw();
      });
      sort.className = "sort";
      bar.append(sort);
    } else {
      const reverse = button(state.settings.reverse ? t.sortReverse : t.sortForward, "text", () => {
        state.settings = { ...state.settings, reverse: !state.settings.reverse };
        void saveSettings();
      });
      reverse.className = "sort";
      bar.append(reverse);
    }
  }
  const add = button(t.add, undefined, () => {
    sorting = false;
    draw("new");
  });
  add.className = "add";
  if (editing !== "new") bar.append(add);
  if (sorting && state.settings.sort === "manual") {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = t.sortHint;
    app.replaceChildren(hint, list, bar);
  } else app.replaceChildren(list, bar);
}

let midnight = 0;
function drawAtMidnight() {
  const now = new Date();
  clearTimeout(midnight);
  midnight = setTimeout(() => void refresh(), new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime());
}

let drawing = false;
let synced = false;
async function refresh() {
  if (drawing) return;
  drawing = true;
  try {
    await load();
    draw();
    if (!synced) {
      synced = true;
      void syncCalendar();
      if (nt.context.place === "page") void schedule(state.cards).catch(() => undefined);
    }
    drawAtMidnight();
  } finally {
    drawing = false;
  }
}

nt.on("data", () => void refresh());
nt.on("context", () => void refresh());
void refresh();
