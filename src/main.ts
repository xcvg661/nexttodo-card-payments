import "./style.css";
import { arrange, cardJson, type Card, daysUntil, dropCalendar, dueMonth, load, paymentDate, say, saveSettings, schedule, settled, state, statementDate, syncCalendar, syncCard, tone } from "./cards";

const app = document.querySelector<HTMLElement>("#app")!;
let sorting = false;
let openSwipe: string | undefined;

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
  const dueHint = document.createElement("span");
  dueHint.className = "note";
  dueHint.textContent = t.dueHint;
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
  const dueField = field(t.dueMonth, due);
  dueField.append(dueHint);
  sheet.append(field(t.name, name), field(t.statement, statement.select), field(t.payment, payment.select), dueField, field(t.note, note), actions);
  return sheet;
}

async function save(card: Card) {
  try {
    await nt.storage.set(`card:${card.id}`, cardJson(card));
    await schedule([card]);
    await syncCard(card);
    await refresh(false);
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
    await syncCard(next);
    await refresh(false);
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
  await refresh(false);
}

async function chooseSort(at: HTMLElement) {
  const t = say();
  const current = state.settings.sort === "manual" ? "manual" : state.settings.reverse ? "later" : "soon";
  const chosen = await nt.ui.choose(
    [
      { value: "manual", label: t.sortManual },
      { value: "soon", label: t.sortSoon },
      { value: "later", label: t.sortLater },
    ],
    { at, value: current },
  );
  if (chosen !== "manual" && chosen !== "soon" && chosen !== "later") return;
  sorting = chosen === "manual";
  openSwipe = undefined;
  if (chosen === current) {
    draw();
    return;
  }
  state.settings = { ...state.settings, sort: chosen === "manual" ? "manual" : "due", reverse: chosen === "later" };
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
  await nt.storage.set(`card:${here.id}`, cardJson(here));
  await nt.storage.set(`card:${there.id}`, cardJson(there));
  await refresh(false);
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
  when.className = paid ? "when" : `when ${tone(left)}`;
  when.textContent = paid ? t.settled : left === 0 ? t.today : left === 1 ? t.tomorrow : left > 1 ? t.left(left) : t.overdue(-left);
  const meta = document.createElement("p");
  meta.className = "meta";
  const bill = document.createElement("span");
  bill.textContent = t.metaBill(card.statement);
  const pay = document.createElement("span");
  pay.textContent = dueMonth(card) === "next" ? t.metaPayNext(card.payment) : t.metaPaySame(card.payment);
  meta.append(bill, pay);
  if (card.note) {
    const extra = document.createElement("span");
    extra.textContent = card.note;
    meta.append(extra);
  }
  const text = document.createElement("div");
  text.className = "text";
  text.append(heading);
  const top = document.createElement("div");
  top.className = "top";
  top.append(mark, text, when);
  const track = document.createElement("div");
  track.className = paid ? "track" : `track ${tone(left)}`;
  const bar = document.createElement("span");
  bar.style.width = paid || left <= 0 ? "100%" : `${Math.max(4, Math.min(100, Math.round(((span - left) / span) * 100)))}%`;
  track.append(bar);
  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(button(paid ? t.undo : t.settled, "text", () => void markPaid(card)));
  if (sorting && !paid && state.settings.sort === "manual") {
    const up = button(t.up, "text", () => void move(card, -1));
    const down = button(t.down, "text", () => void move(card, 1));
    if (!place.up) up.setAttribute("disabled", "");
    if (!place.down) down.setAttribute("disabled", "");
    actions.append(up, down);
  }
  article.append(top, meta, track);
  if (open) article.append(form(card, () => draw()));
  else article.append(actions);
  if (open) return article;
  return swipe(card, article);
}

const REVEAL = 76;

/** Slide the card left to uncover Edit. A vertical move keeps scrolling the page. */
function swipe(card: Card, article: HTMLElement) {
  const shell = document.createElement("div");
  shell.className = "swipe";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "reveal";
  edit.textContent = say().edit;
  edit.addEventListener("click", () => {
    openSwipe = undefined;
    sorting = false;
    draw(card.id);
  });
  const track = document.createElement("div");
  track.className = "swipe-track";
  track.append(article, edit);
  shell.append(track);
  const opened = () => openSwipe === card.id;
  if (opened()) track.style.transform = `translateX(${-REVEAL}px)`;
  let startX = 0;
  let startY = 0;
  let origin = 0;
  let axis = "";
  let dragging = false;
  const place = (x: number) => {
    track.style.transform = x ? `translateX(${x}px)` : "";
  };
  article.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, nt-button, input, textarea, nt-select, a")) return;
    startX = event.clientX;
    startY = event.clientY;
    origin = opened() ? -REVEAL : 0;
    axis = "";
    dragging = true;
  });
  article.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis === "y") {
        dragging = false;
        return;
      }
      track.classList.add("dragging");
      article.setPointerCapture(event.pointerId);
    }
    place(Math.max(-REVEAL, Math.min(0, origin + dx)));
  });
  const end = (event: PointerEvent) => {
    if (!dragging || axis !== "x") {
      dragging = false;
      return;
    }
    dragging = false;
    track.classList.remove("dragging");
    const stay = origin + event.clientX - startX < -REVEAL / 2;
    if (stay) openSwipe = card.id;
    else if (openSwipe === card.id) openSwipe = undefined;
    place(stay ? -REVEAL : 0);
  };
  article.addEventListener("pointerup", end);
  article.addEventListener("pointercancel", end);
  return shell;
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
  const head = document.createElement("div");
  head.className = "head";
  if (cards.length > 1) {
    const sort = document.createElement("button");
    sort.type = "button";
    sort.className = "sort-btn";
    sort.setAttribute("aria-label", t.sort);
    sort.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M7 12h10M11 18h2"/></svg>';
    sort.addEventListener("click", () => void chooseSort(sort));
    head.append(sort);
  }
  const bar = document.createElement("div");
  bar.className = "bar";
  const add = button(t.add, undefined, () => {
    sorting = false;
    openSwipe = undefined;
    draw("new");
  });
  add.className = "add";
  if (editing !== "new") bar.append(add);
  app.replaceChildren(...(cards.length > 1 ? [head] : []), list, bar);
}

let midnight = 0;
function drawAtMidnight() {
  const now = new Date();
  clearTimeout(midnight);
  midnight = setTimeout(() => void refresh(true), new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime());
}

let drawing = false;
let again = false;
async function refresh(sync: boolean) {
  if (drawing) {
    again = sync || again;
    return;
  }
  drawing = true;
  try {
    await load();
    if (sync) {
      await syncCalendar();
      await load();
      if (nt.context.place === "page") await schedule(state.cards).catch(() => undefined);
    }
    draw();
    drawAtMidnight();
  } finally {
    drawing = false;
    if (again) {
      again = false;
      void refresh(true);
    }
  }
}

nt.on("data", () => void refresh(true));
nt.on("context", () => void refresh(false));
void refresh(true);
