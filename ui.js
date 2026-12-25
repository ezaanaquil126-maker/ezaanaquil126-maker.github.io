// Small helpers shared by the demos.
export const $ = (id) => document.getElementById(id);

/** Text is always set as text, never read as HTML. */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...children.flat().filter((c) => c != null && c !== false));
  return node;
}
export const money = (n) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Keeps demo data in this browser. Works without storage too, it just forgets. */
export function store(key, fresh) {
  let data;
  try { data = JSON.parse(localStorage.getItem(key)); } catch { /* private mode */ }
  const box = { data: data ?? fresh(), save() { try { localStorage.setItem(key, JSON.stringify(box.data)); } catch { /* private mode */ } }, reset() { box.data = fresh(); box.save(); } };
  return box;
}
/** One choice from a few, as real radio buttons. */
export function choices(name, items, value, pick) {
  return el("div", { class: "choices" }, items.map((i) => el("label", { class: "choice" },
    el("input", { type: "radio", name, value: i.id, checked: String(i.id) === String(value), onchange: () => pick(i.id) }), el("span", {}, i.name, i.note ? el("small", {}, i.note) : null))));
}
export function stepper(label, n, change) {
  return el("div", { class: "stepper" },
    el("button", { type: "button", "aria-label": `Remove one ${label}`, disabled: n === 0, onclick: () => change(n - 1) }, "−"),
    el("output", { "aria-label": `${label}: ${n}` }, String(n)),
    el("button", { type: "button", "aria-label": `Add one ${label}`, disabled: n >= 9, onclick: () => change(n + 1) }, "+"));
}
/** Redraw a panel without losing the keyboard's place. */
export function draw(target, ...nodes) {
  const old = document.activeElement, inside = target.contains(old);
  const id = inside && (old.getAttribute("aria-label") || (old.name && `${old.name}=${old.value}`) || old.textContent);
  target.replaceChildren(...nodes.flat().filter(Boolean));
  if (inside) [...target.querySelectorAll("button,input")].find((n) => !n.disabled && (n.getAttribute("aria-label") || (n.name && `${n.name}=${n.value}`) || n.textContent) === id)?.focus({ preventScroll: true });
}
