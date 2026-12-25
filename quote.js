import { CLEANS, EXTRAS, RATES, REPEATS, quote } from "./logic.js";
import { $, choices, draw, el, money, stepper, store } from "./ui.js";

const ROOMS = { bedroom: "Bedrooms", bathroom: "Bathrooms", kitchen: "Kitchens", living: "Living rooms" };
const box = store("demo-quote", () => ({ rates: { ...RATES }, asks: [] }));
const job = { rooms: { bedroom: 2, bathroom: 1, kitchen: 1, living: 1 }, clean: "regular", extras: [], repeat: "once" };
let done = "";
const set = (key) => (value) => { job[key] = value; done = ""; render(); };

function render() {
  const price = quote(job, box.data.rates);
  draw($("job"),
    el("h3", {}, "Your home"), el("ul", { class: "menu" }, Object.entries(ROOMS).map(([k, label]) => el("li", {}, el("strong", {}, label), stepper(label.toLowerCase(), job.rooms[k], (n) => { job.rooms[k] = n; done = ""; render(); })))),
    el("h3", {}, "What kind of clean?"), choices("clean", CLEANS, job.clean, set("clean")),
    el("h3", {}, "Anything extra?"), el("div", { class: "choices" }, EXTRAS.map((x) => el("label", { class: "choice" },
      el("input", { type: "checkbox", name: "extra", value: x.id, checked: job.extras.includes(x.id), onchange: (e) => set("extras")(e.target.checked ? [...job.extras, x.id] : job.extras.filter((i) => i !== x.id)) }), el("span", {}, x.name, el("small", {}, money(x.price)))))),
    el("h3", {}, "How often?"), choices("repeat", REPEATS.map((r) => ({ ...r, note: r.off ? `${r.off * 100}% off` : null })), job.repeat, set("repeat")));
  $("price").textContent = money(price);
  $("askBtn").disabled = !price;
  $("said").textContent = done;
  draw($("rates"), Object.entries(ROOMS).map(([k, label]) => el("label", {}, label, el("input", { type: "range", name: `rate-${k}`, min: 10, max: 80, step: 5, value: box.data.rates[k], "aria-label": `Price for ${label.toLowerCase()}`,
    oninput: (e) => { box.data.rates[k] = +e.target.value; box.save(); e.target.nextSibling.textContent = money(+e.target.value); $("price").textContent = money(quote(job, box.data.rates)); } }), el("output", {}, money(box.data.rates[k])))));
  draw($("asks"), box.data.asks.length ? box.data.asks.map((a) => el("li", { class: "fresh" }, el("strong", {}, money(a.price)), el("div", {}, a.who, el("small", {}, a.about)),
    el("button", { type: "button", "aria-label": `Clear request from ${a.who}`, onclick: () => { box.data.asks = box.data.asks.filter((x) => x !== a); box.save(); render(); } }, "Done"))) : el("li", { class: "empty" }, "Requests land here."));
}
$("askForm").onsubmit = (e) => {
  e.preventDefault();
  const price = quote(job, box.data.rates), who = $("who").value.trim();
  if (!price) return;
  const rooms = Object.entries(job.rooms).filter(([, n]) => n).map(([k, n]) => `${n} ${n === 1 ? ROOMS[k].slice(0, -1).toLowerCase() : ROOMS[k].toLowerCase()}`);
  box.data.asks.unshift({ who, price, about: [CLEANS.find((c) => c.id === job.clean).name, REPEATS.find((r) => r.id === job.repeat).name.toLowerCase(), ...rooms, ...EXTRAS.filter((x) => job.extras.includes(x.id)).map((x) => x.name.toLowerCase())].join(", ") });
  box.save(); done = `Sent. The cleaner has your request for ${money(price)}, ${who}.`; $("who").value = ""; render();
};
$("resetBtn").onclick = () => { box.reset(); done = ""; render(); };
render();
