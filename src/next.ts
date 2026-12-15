import "./next.css";
import { daysUntil, dueSoon, load, paymentDate, say, state, syncCalendar } from "./cards";

const root = document.querySelector<HTMLElement>("#next")!;

function when(left: number) {
  const t = say();
  if (left === 0) return t.today;
  if (left === 1) return t.tomorrow;
  if (left > 1) return t.left(left);
  return t.overdue(-left);
}

function draw() {
  const now = new Date();
  const cards = dueSoon(undefined, now);
  if (!cards.length) {
    root.replaceChildren();
    return;
  }
  const list = document.createElement("section");
  list.className = "soon";
  for (const card of cards) {
    const left = daysUntil(paymentDate(card, now), now);
    const chip = document.createElement("div");
    chip.className = "chip";
    chip.setAttribute("role", "button");
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = card.name;
    const due = document.createElement("span");
    due.className = "when";
    due.textContent = when(left);
    chip.append(name, due);
    chip.addEventListener("click", () => {
      const folder = state.settings.folder;
      if (folder) void nt.ui.open(folder);
    });
    list.append(chip);
  }
  root.replaceChildren(list);
}

async function refresh() {
  await load();
  draw();
}

async function boot() {
  await load();
  draw();
  await syncCalendar();
}

nt.on("data", () => void refresh());
nt.on("context", () => draw());
void boot();
