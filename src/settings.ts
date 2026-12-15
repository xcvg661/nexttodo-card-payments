import "./settings.css";
import { cardJson, LIMITS, load, say, saveSettings, type Settings, settingsOf, showsCalendar, showsNext, state, syncCalendar } from "./cards";

const root = document.querySelector<HTMLElement>("#settings")!;

function stepper(key: "hour" | "minute" | "ahead" | "within") {
  const { min, max } = LIMITS[key];
  const control = document.createElement("nt-stepper") as HTMLElement & { value: string };
  control.value = String(state.settings[key]);
  control.setAttribute("min", String(min));
  control.setAttribute("max", String(max));
  control.setAttribute("step", "1");
  control.addEventListener("change", () => {
    void save({ ...state.settings, [key]: Number(control.value) });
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
    await syncCalendar();
  } catch (error) {
    await nt.ui.toast(error instanceof Error ? error.message : say().needName);
  } finally {
    writing = false;
    draw();
  }
}

async function save(next: Settings) {
  state.settings = settingsOf({ ...state.settings, ...next, folder: state.settings.folder });
  await saveSettings();
  await syncCalendar();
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
