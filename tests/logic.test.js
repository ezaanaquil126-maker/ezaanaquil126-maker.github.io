import { test } from "node:test";
import assert from "node:assert/strict";
import { CLOSE, OPEN, RATES, basketTotal, clock, freeTimes, openDays, quote } from "../logic.js";

const ask = { day: "d", barber: "Sam", minutes: 30 };
test("an empty day offers every slot up to closing", () => {
  const t = freeTimes([], ask);
  assert.equal(t[0], OPEN); assert.equal(t.at(-1), CLOSE - 30); assert.equal(t.length, 16);
});
test("a booking blocks its own time and long jobs that would run into it", () => {
  const booked = [{ day: "d", barber: "Sam", start: 600, minutes: 30 }];
  assert.equal(freeTimes(booked, ask).includes(600), false);
  assert.equal(freeTimes(booked, ask).includes(570), true);
  assert.equal(freeTimes(booked, { ...ask, minutes: 60 }).includes(570), false);
  assert.equal(freeTimes(booked, { ...ask, barber: "Leo" }).includes(600), true);
  assert.equal(freeTimes(booked, { ...ask, day: "e" }).includes(600), true);
});
test("times already gone today are not offered", () => {
  assert.equal(freeTimes([], { ...ask, after: 700 })[0], 720);
  assert.deepEqual(freeTimes([], { ...ask, after: CLOSE }), []);
});
test("Sundays are skipped", () => {
  const days = openDays(new Date(2026, 0, 3), 3); // a Saturday
  assert.deepEqual(days.map((d) => d.getDay()), [6, 1, 2]);
});
test("clock times read normally", () => {
  assert.equal(clock(540), "9:00 am"); assert.equal(clock(720), "12:00 pm"); assert.equal(clock(810), "1:30 pm");
});
test("basket adds up", () => {
  assert.equal(basketTotal({}), 0); assert.equal(basketTotal({ marg: 2, lemo: 1 }), 25.5);
});
test("quotes multiply rooms, add extras, then take the discount off", () => {
  const job = { rooms: { bedroom: 2, bathroom: 1, kitchen: 1, living: 1 }, clean: "regular", extras: [], repeat: "once" };
  assert.equal(quote(job), 135);
  assert.equal(quote({ ...job, clean: "deep", extras: ["oven"], repeat: "week" }), 197);
  assert.equal(quote(job, { ...RATES, bedroom: 50 }), 185);
  assert.equal(quote({ ...job, rooms: { bedroom: 0 }, extras: ["oven"] }), 0);
});
