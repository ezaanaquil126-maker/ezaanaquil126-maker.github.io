// The rules behind each demo. No page code here, so it can all be tested.

/* Booking */
export const OPEN = 9 * 60, CLOSE = 17 * 60, STEP = 30;
export const SERVICES = [
  { id: "cut", name: "Haircut", minutes: 30, price: 25 },
  { id: "beard", name: "Beard trim", minutes: 30, price: 15 },
  { id: "both", name: "Haircut and beard", minutes: 60, price: 35 },
];
export const BARBERS = ["Sam", "Leo"];
export const clock = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "am" : "pm"}`;
const clash = (b, start, minutes) => start < b.start + b.minutes && b.start < start + minutes;

/** Every start time that still fits before closing without overlapping another booking. */
export function freeTimes(bookings, { day, barber, minutes, after = 0 }) {
  const taken = bookings.filter((b) => b.day === day && b.barber === barber), out = [];
  for (let t = OPEN; t + minutes <= CLOSE; t += STEP) if (t > after && !taken.some((b) => clash(b, t, minutes))) out.push(t);
  return out;
}
/** The next days the shop is open. Closed on Sundays. */
export function openDays(from, count) {
  const out = [];
  for (let d = new Date(from.getFullYear(), from.getMonth(), from.getDate()); out.length < count; d.setDate(d.getDate() + 1)) if (d.getDay() !== 0) out.push(new Date(d));
  return out;
}
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* Ordering */
export const MENU = [
  { id: "marg", group: "Pizza", name: "Margherita", about: "Tomato, mozzarella, basil", price: 11, veg: true },
  { id: "pepp", group: "Pizza", name: "Pepperoni", about: "Tomato, mozzarella, beef pepperoni", price: 13 },
  { id: "fung", group: "Pizza", name: "Mushroom", about: "Garlic cream, mushrooms, thyme", price: 13, veg: true },
  { id: "garl", group: "Sides", name: "Garlic bread", about: "Four slices, parsley butter", price: 5, veg: true },
  { id: "wing", group: "Sides", name: "Hot wings", about: "Eight wings, chilli glaze", price: 8 },
  { id: "sala", group: "Sides", name: "Green salad", about: "Leaves, cucumber, lemon", price: 6, veg: true },
  { id: "lemo", group: "Drinks", name: "Lemonade", about: "Made here every morning", price: 3.5, veg: true },
  { id: "wate", group: "Drinks", name: "Sparkling water", about: "Cold bottle", price: 2.5, veg: true },
];
export const basketTotal = (basket) => MENU.reduce((sum, m) => sum + m.price * (basket[m.id] ?? 0), 0);
export const STAGES = ["New", "Cooking", "Ready"];

/* Quotes */
export const RATES = { bedroom: 25, bathroom: 30, kitchen: 35, living: 20 };
export const CLEANS = [{ id: "regular", name: "Regular", times: 1 }, { id: "deep", name: "Deep clean", times: 1.6 }, { id: "move", name: "Moving out", times: 2 }];
export const EXTRAS = [{ id: "oven", name: "Inside the oven", price: 30 }, { id: "windows", name: "Inside windows", price: 40 }, { id: "fridge", name: "Inside the fridge", price: 20 }];
export const REPEATS = [{ id: "once", name: "Just once", off: 0 }, { id: "month", name: "Monthly", off: 0.1 }, { id: "week", name: "Weekly", off: 0.2 }];

/** Rooms are multiplied by the kind of clean. Extras are flat. The repeat discount comes off the lot. */
export function quote({ rooms, clean, extras, repeat }, rates = RATES) {
  const base = Object.entries(rooms).reduce((s, [k, n]) => s + n * rates[k], 0) * CLEANS.find((c) => c.id === clean).times;
  const added = base ? EXTRAS.filter((e) => extras.includes(e.id)).reduce((s, e) => s + e.price, 0) : 0;
  return Math.round((base + added) * (1 - REPEATS.find((r) => r.id === repeat).off));
}
