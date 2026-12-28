/* Logging every day (Dec 28): which days are asked for, and what keeps it quiet */
import { check } from "./harness.mjs";
import { at, D, group } from "./dec-days.mjs";
import { her, due, sheet } from "./must-log-her.mjs";
const full = d => ({ food: [1, 2, 3].map(i => ({ id: "x" + d + i, date: D(d), name: "Idli", kcal: 200, p: 6, at: at(d, 12) })), sleep: [{ id: "s" + d, date: D(d), bed: "23:00", wake: "07:00", q: 3 }] });

export default async function () {
  let fails = 0;
  fails += await group("other days", { now: at(30, 9, 30), mine: { ...full(28), water: { [D(28)]: 1 } } }, async page => {
    await her(page); const L = await due(page);
    check(L.join() === "reflect:28:Reflection,sleep:29:Sleep,food:29:Breakfast, Lunch, Dinner,water:29:Water,reflect:29:Reflection,food:30:Breakfast", "A missed day keeps being asked for; this morning only what's due " + L);
    await page.evaluate(() => { startTimer("Study", null); lsSet(".mlNext", 0); document.getElementById("focus")?.remove(); mlTick(); }); check(!(await sheet(page)), "A study timer isn't interrupted");
  });
  fails += await group("gentle day", { now: at(28, 21), theirs: { care: [{ id: "c", to: "uMe", text: "rest", gentle: true, at: at(28, 12) }] } }, async page => {
    await her(page); check(!(await due(page)).length, "A gentle day from her duo turns it off for the day"); });
  fails += await group("before", { now: at(27, 21) }, async page => { await her(page); check(!(await due(page)).length && await page.evaluate(() => !mlOn()), "Not on before Monday"); });
  return fails;
}
