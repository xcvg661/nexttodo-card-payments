import "./settings.css";
import { LIMITS, load, say, schedule, type Settings, settingsOf, state } from "./cards";

const root = document.querySelector<HTMLElement>("#settings")!;

function stepper(key: keyof Settings) {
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

async function save(next: Settings) {
  state.settings = settingsOf(next);
  await nt.storage.set("settings", state.settings);
  await load();
  await schedule(state.cards);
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
  group.append(row, ahead);
  root.replaceChildren(group);
  if (!nt.context.can.notify) {
    const note = document.createElement("p");
    note.className = "web";
    note.textContent = t.web;
    root.append(note);
  }
}

nt.on("data", () => void load().then(draw));
nt.on("context", () => draw());
void load().then(draw);
