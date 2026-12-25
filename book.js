import { BARBERS, SERVICES, clock, dayKey, freeTimes, openDays } from "./logic.js";
import { $, choices, draw, el, money, store } from "./ui.js";

const now = new Date(), days = openDays(now, 6), keys = days.map(dayKey);
const name = (d) => d.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });
const box = store("demo-book", () => ({ bookings: [
  { id: 1, day: keys[1], barber: "Sam", service: "cut", start: 600, minutes: 30, who: "Sample: Dan" },
  { id: 2, day: keys[1], barber: "Leo", service: "both", start: 660, minutes: 60, who: "Sample: Omar" },
  { id: 3, day: keys[1], barber: "Sam", service: "beard", start: 840, minutes: 30, who: "Sample: Chris" },
] }));
if (!box.data.bookings.some((b) => keys.includes(b.day))) box.reset();
const want = { service: "cut", barber: "Sam", day: keys[1], start: null };
let done = "";

const service = (id) => SERVICES.find((s) => s.id === id);
function times() {
  const after = want.day === dayKey(now) ? now.getHours() * 60 + now.getMinutes() : 0;
  return freeTimes(box.data.bookings, { ...want, minutes: service(want.service).minutes, after });
}
const set = (key) => (value) => { want[key] = value; if (!times().includes(want.start)) want.start = null; done = ""; render(); };

function render() {
  const free = times();
  draw($("pick"),
    el("h3", {}, "What do you need?"), choices("service", SERVICES.map((s) => ({ ...s, note: `${money(s.price)}, ${s.minutes} min` })), want.service, set("service")),
    el("h3", {}, "Who with?"), choices("barber", BARBERS.map((b) => ({ id: b, name: b })), want.barber, set("barber")),
    el("h3", {}, "Which day?"), choices("day", days.map((d, i) => ({ id: keys[i], name: name(d) })), want.day, set("day")),
    el("h3", {}, "What time?"), free.length ? el("div", { class: "tight" }, choices("start", free.map((t) => ({ id: t, name: clock(t) })), want.start, set("start"))) : el("p", { class: "empty" }, `${want.barber} is full that day. Try another day.`));
  $("bookBtn").textContent = want.start == null ? "Pick a time to book" : `Book ${clock(want.start)}, ${money(service(want.service).price)}`;
  $("bookBtn").disabled = want.start == null;
  $("said").textContent = done;

  $("ownerTitle").textContent = name(days[keys.indexOf(want.day)]);
  const today = box.data.bookings.filter((b) => b.day === want.day).sort((a, b) => a.start - b.start);
  $("ownerSum").textContent = `${today.length} booked, ${money(today.reduce((s, b) => s + service(b.service).price, 0))}`;
  draw($("diary"), today.length ? today.map((b) => el("li", { class: b.id === box.data.last ? "fresh" : "" },
    el("strong", {}, clock(b.start)), el("div", {}, b.who, el("small", {}, `${service(b.service).name} with ${b.barber}`)),
    el("button", { type: "button", "aria-label": `Cancel ${b.who} at ${clock(b.start)}`, onclick: () => { box.data.bookings = box.data.bookings.filter((x) => x !== b); box.save(); render(); } }, "Cancel")))
    : el("li", { class: "empty" }, "Nothing booked yet."));
}
$("bookForm").onsubmit = (e) => {
  e.preventDefault();
  if (want.start == null || !times().includes(want.start)) return render();
  const who = $("who").value.trim(), s = service(want.service), id = Date.now();
  box.data.bookings.push({ id, day: want.day, barber: want.barber, service: s.id, start: want.start, minutes: s.minutes, who });
  box.data.last = id; box.save();
  done = `Booked. See you at ${clock(want.start)}, ${who}. It's in the shop's diary now.`;
  want.start = null; $("who").value = ""; render();
};
$("resetBtn").onclick = () => { box.reset(); done = ""; render(); };
render();
