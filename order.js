import { MENU, STAGES, basketTotal } from "./logic.js";
import { $, draw, el, money, stepper, store } from "./ui.js";

const box = store("demo-order", () => ({ next: 13, mine: null, orders: [{ no: 12, who: "Sample: Priya", items: { marg: 1, lemo: 2 }, stage: 1 }] }));
let basket = {}, vegOnly = false;
const item = (id) => MENU.find((m) => m.id === id);

function render() {
  const shown = MENU.filter((m) => !vegOnly || m.veg), total = basketTotal(basket);
  draw($("menu"), [...new Set(shown.map((m) => m.group))].flatMap((g) => [el("h3", {}, g),
    el("ul", { class: "menu" }, shown.filter((m) => m.group === g).map((m) => el("li", {},
      el("div", {}, el("strong", {}, m.name), el("small", {}, m.about + (m.veg ? " (vegetarian)" : ""))), el("span", { class: "price" }, money(m.price)),
      stepper(m.name, basket[m.id] ?? 0, (n) => { basket[m.id] = n; render(); }))))]));
  $("orderBtn").disabled = !total;
  $("orderBtn").textContent = total ? `Order for ${money(total)}` : "Add something to order";
  const mine = box.data.orders.find((o) => o.no === box.data.mine);
  $("said").textContent = mine ? `Order ${mine.no}: ${["the kitchen has it", "it's cooking", "ready to collect"][mine.stage]}.` : box.data.mine ? "Collected. Enjoy!" : "";

  const { orders } = box.data;
  $("ownerSum").textContent = `${orders.length} open, ${money(orders.reduce((s, o) => s + basketTotal(o.items), 0))}`;
  draw($("tickets"), orders.length ? orders.map((o) => el("li", { class: `ticket s${o.stage}` },
    el("header", {}, el("strong", {}, `#${o.no}`), el("span", {}, STAGES[o.stage])), el("p", {}, o.who),
    el("ul", {}, Object.entries(o.items).filter(([, n]) => n).map(([id, n]) => el("li", {}, `${n} × ${item(id).name}`))),
    el("button", { type: "button", "aria-label": `${["Start cooking", "Mark ready", "Hand over"][o.stage]} order ${o.no}`, onclick: () => { if (o.stage < 2) o.stage++; else box.data.orders = orders.filter((x) => x !== o); box.save(); render(); } }, ["Start cooking", "Mark ready", "Hand over"][o.stage])))
    : el("li", { class: "empty" }, "No open orders."));
}
$("vegOnly").onchange = (e) => { vegOnly = e.target.checked; render(); };
$("orderForm").onsubmit = (e) => {
  e.preventDefault();
  if (!basketTotal(basket)) return;
  const no = box.data.next++;
  box.data.orders.push({ no, who: $("who").value.trim(), items: basket, stage: 0 }); box.data.mine = no; box.save();
  basket = {}; $("who").value = ""; render();
};
$("resetBtn").onclick = () => { box.reset(); basket = {}; render(); };
render();
