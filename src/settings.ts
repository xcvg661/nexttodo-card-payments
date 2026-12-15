import "./settings.css";
import { cardJson, LIMITS, load, say, saveSettings, schedule, showsCalendar, showsNext, state, syncCalendar } from "./cards";

const root = document.querySelector<HTMLElement>("#settings")!;

const queued = new Map<"hour" | "minute" | "ahead" | "within", number>();
let queuedTimer = 0;

function stepper(key: "hour" | "minute" | "ahead" | "within") {
  const { min, max } = LIMITS[key];
  const control = document.createElement("nt-stepper") as HTMLElement & { value: number };
  control.setAttribute("min", String(min));
  control.setAttribute("max", String(max));
  control.setAttribute("step", "1");
  control.setAttribute("value", String(state.settings[key]));
  control.addEventListener("change", () => {
    const value = Number(control.value);
    if (!Number.isInteger(value)) return;
    queued.set(key, value);
    clearTimeout(queuedTimer);
    queuedTimer = setTimeout(() => void flushNumbers(), 600);
  });
  return control;
}

function toggle(label: string, on: boolean, change: (on: boolean) => void) {
  const wrap = document.createElement("span");
  wrap.className = "toggle";
  const name = document.createElement("span");
  name.textContent = label;
  const input = document.createElement("nt-switch") as HTMLElement & { checked: boolean };
  let current = on;
  input.checked = on;
  input.addEventListener("change", () => {
    current = typeof input.checked === "boolean" && input.checked !== current ? input.checked : !current;
    change(current);
  });
  wrap.append(name, input);
  return wrap;
}

let writing = false;

async function patch(id: string, change: { showNext?: boolean; showCalendar?: boolean }) {
  const card = state.cards.find((item) => item.id === id);
  if (!card || writing) return;
  writing = true;
  try {
    await nt.storage.set(`card:${id}`, cardJson({ ...card, ...change }));
    await load();
    try {
      await syncCalendar();
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
      await nt.ui.toast(code === "too_fast" ? "改得太快了，等一分钟再试" : error instanceof Error ? error.message : say().needName);
    }
  } catch (error) {
    await nt.ui.toast(error instanceof Error ? error.message : say().needName);
  } finally {
    writing = false;
    draw();
  }
}

async function flushNumbers() {
  if (writing || queued.size === 0) return;
  const changes = [...queued.entries()];
  queued.clear();
  writing = true;
  let within = false;
  let remind = false;
  try {
    for (const [key, value] of changes) {
      const { min, max } = LIMITS[key];
      if (value < min || value > max || state.settings[key] === value) continue;
      state.settings = { ...state.settings, [key]: value };
      if (key === "within") within = true;
      else remind = true;
    }
    await saveSettings();
    if (within) await syncCalendar();
    if (remind) await schedule(state.cards);
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    await nt.ui.toast(code === "too_fast" ? "改得太快了，等一分钟再调" : error instanceof Error ? error.message : say().needName);
  } finally {
    writing = false;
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
    const end = document.createElement("span");
    end.slot = "end";
    end.className = "time";
    end.append(toggle(t.nextList, showsNext(card), (on) => patch(card.id, { showNext: on })), toggle(t.calendar, showsCalendar(card), (on) => patch(card.id, { showCalendar: on })));
    line.append(end);
    picks.append(line);
  }
  root.replaceChildren(group, picks);
  if (!nt.context.can.notify) {
    const note = document.createElement("p");
    note.className = "web";
    note.textContent = t.web;
    root.append(note);
  }
}

nt.on("data", () => {
  if (!writing) void load().then(draw);
});
nt.on("context", () => draw());
void load().then(draw);
