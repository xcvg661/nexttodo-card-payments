import "./settings.css";
import { cardJson, type Card, LIMITS, load, say, saveSettings, schedule, settingsOf, showsCalendar, showsNext, state, syncCalendar, syncCard, type Settings } from "./cards";

const root = document.querySelector<HTMLElement>("#settings")!;

type CardChange = { showNext?: boolean; showCalendar?: boolean };
type NumberKey = "hour" | "minute" | "ahead" | "within";
const SETTING_KEYS = ["hour", "minute", "ahead", "within", "sort", "reverse"] as const;

/** What the user is editing, before anything is written. Nothing here touches NextTodo until Save. */
let draft: Settings = { ...state.settings };
const cardDraft = new Map<string, CardChange>();
let dirty = false;
let saving = false;

function settingsChanged() {
  return SETTING_KEYS.some((key) => draft[key] !== state.settings[key]);
}

function remindChanged() {
  return draft.hour !== state.settings.hour || draft.minute !== state.settings.minute || draft.ahead !== state.settings.ahead;
}

function nextOn(card: Card) {
  return cardDraft.get(card.id)?.showNext ?? showsNext(card);
}

function calOn(card: Card) {
  return cardDraft.get(card.id)?.showCalendar ?? showsCalendar(card);
}

function stepper(key: NumberKey) {
  const { min, max } = LIMITS[key];
  const control = document.createElement("nt-stepper") as HTMLElement & { value: number };
  control.setAttribute("min", String(min));
  control.setAttribute("max", String(max));
  control.setAttribute("step", "1");
  control.setAttribute("value", String(draft[key]));
  control.addEventListener("change", () => {
    const value = Number(control.value);
    if (!Number.isInteger(value) || value === draft[key]) return;
    draft = { ...draft, [key]: value };
    dirty = true;
    draw();
  });
  return control;
}

function toggle(label: string, on: boolean, change: (on: boolean) => void) {
  const wrap = document.createElement("span");
  wrap.className = "toggle";
  const name = document.createElement("span");
  name.textContent = label;
  const input = document.createElement("nt-switch") as HTMLElement & { checked: boolean };
  input.checked = on;
  input.addEventListener("change", () => change(!on));
  wrap.append(name, input);
  return wrap;
}

function stageCard(id: string, change: CardChange) {
  const saved = state.cards.find((item) => item.id === id);
  if (!saved) return;
  const base: CardChange = { showNext: showsNext(saved), showCalendar: showsCalendar(saved) };
  const next = { ...base, ...cardDraft.get(id), ...change };
  if (next.showNext === base.showNext && next.showCalendar === base.showCalendar) cardDraft.delete(id);
  else cardDraft.set(id, next);
  dirty = settingsChanged() || cardDraft.size > 0;
  draw();
}

/** Applies the draft once. Unchanged cards and settings are not written at all. */
async function saveAll() {
  if (saving || !dirty) return;
  saving = true;
  const settingsNeedSave = settingsChanged();
  const remindNeed = remindChanged();
  const withinChanged = draft.within !== state.settings.within;
  const changedCards: Card[] = [];
  try {
    if (settingsNeedSave) {
      state.settings = settingsOf({ ...state.settings, ...draft, folder: state.settings.folder });
      await saveSettings();
    }
    for (const [id, change] of cardDraft) {
      const saved = state.cards.find((item) => item.id === id);
      if (!saved) continue;
      const next = cardJson({ ...saved, ...change });
      if (next.showNext === saved.showNext && next.showCalendar === saved.showCalendar) continue;
      await nt.storage.set(`card:${id}`, next);
      changedCards.push(next);
    }
    if (withinChanged || !state.settings.folder) await syncCalendar();
    else for (const card of changedCards) await syncCard(card);
    await load();
    cardDraft.clear();
    draft = { ...state.settings };
    dirty = false;
    draw();
    if (remindNeed) await schedule(state.cards);
    await nt.ui.toast(say().saved);
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    await nt.ui.toast(code === "too_fast" ? say().tooFast : error instanceof Error ? error.message : say().needName);
  } finally {
    saving = false;
  }
}

function draw() {
  const t = say();
  const group = document.createElement("section");
  group.className = "group";
  const row = document.createElement("nt-row");
  const sub = document.createElement("span");
  sub.slot = "sub";
  sub.textContent = t.timeSub;
  const end = document.createElement("span");
  end.slot = "end";
  end.className = "time";
  end.append(stepper("hour"), document.createTextNode(t.hour), stepper("minute"), document.createTextNode(t.minute));
  row.append(t.time, sub, end);
  const ahead = document.createElement("nt-row");
  const aheadSub = document.createElement("span");
  aheadSub.slot = "sub";
  aheadSub.textContent = t.aheadSub;
  const aheadEnd = document.createElement("span");
  aheadEnd.slot = "end";
  aheadEnd.className = "time";
  aheadEnd.append(stepper("ahead"), document.createTextNode(t.days));
  ahead.append(t.ahead, aheadSub, aheadEnd);
  const within = document.createElement("nt-row");
  const withinSub = document.createElement("span");
  withinSub.slot = "sub";
  withinSub.textContent = t.withinSub;
  const withinEnd = document.createElement("span");
  withinEnd.slot = "end";
  withinEnd.className = "time";
  withinEnd.append(stepper("within"), document.createTextNode(t.days));
  within.append(t.within, withinSub, withinEnd);
  group.append(row, ahead, within);

  const picks = document.createElement("section");
  picks.className = "group picks";
  const head = document.createElement("nt-row");
  const headSub = document.createElement("span");
  headSub.slot = "sub";
  headSub.textContent = t.picksSub;
  head.append(t.picks, headSub);
  picks.append(head);
  for (const card of state.cards) {
    const line = document.createElement("nt-row");
    line.textContent = card.name;
    const controls = document.createElement("span");
    controls.slot = "end";
    controls.className = "time";
    controls.append(
      toggle(t.nextList, nextOn(card), (on) => stageCard(card.id, { showNext: on })),
      toggle(t.calendar, calOn(card), (on) => stageCard(card.id, { showCalendar: on })),
    );
    line.append(controls);
    picks.append(line);
  }

  const parts: HTMLElement[] = [group, picks];
  if (dirty) {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = t.unsaved;
    parts.push(hint);
  }
  const footer = document.createElement("div");
  footer.className = "save-row";
  const save = document.createElement("nt-button");
  save.textContent = t.save;
  if (!dirty) save.setAttribute("disabled", "");
  save.addEventListener("click", () => void saveAll());
  footer.append(save);
  parts.push(footer);
  root.replaceChildren(...parts);

  if (!nt.context.can.notify) {
    const note = document.createElement("p");
    note.className = "web";
    note.textContent = t.web;
    root.append(note);
  }
}

async function reload() {
  await load();
  draft = { ...state.settings };
  cardDraft.clear();
  dirty = false;
  draw();
}

nt.on("data", () => {
  if (!dirty && !saving) void reload();
});
nt.on("context", () => draw());
void reload();
