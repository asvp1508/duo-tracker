/* Goals of every kind, for the t-goals tests, and the two screen sizes they run on */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
const hour = (d, h, n, s = "s1") => ({ id: "t" + d + h, cat: "Study", subjectId: s, start: at(d, h), end: at(d, h) + n * 36e5 });
/* Monday Dec 28; the week began Sunday the 27th */
const mine = {
  subjects: [...subjects, { id: "s2", name: "Chemistry", color: "#ff7a59" }],
  time: [hour(8, 16, 4), hour(15, 16, 6), hour(22, 16, 5), hour(27, 16, 2), hour(27, 19, 1, "s2")],
  goals: [
    { id: "g1", title: "Read 12 books", cur: 4, target: 12, unit: "books", due: "2027-02-28" },
    { id: "g2", title: "Study every week", cur: 0, target: 5, unit: "hours", src: "study", sub: "s1", every: "week", start: D(6), due: "" },
    { id: "g3", title: "Science fair", kind: "steps", start: D(1), due: "2026-12-31", cur: 0, target: 0, unit: "steps", steps: [{ id: "a", text: "Pick a topic", done: true, on: D(5) }, { id: "b", text: "Find three sources", done: false, on: "" }, { id: "c", text: "Write it", done: false, on: "" }] },
    { id: "g4", title: "Weigh 72 kg", mode: "set", from: 80, cur: 80, target: 72, unit: "kg", start: D(1), due: "2027-01-31", log: [{ id: "l1", d: D(1), n: 80 }, { id: "l2", d: D(20), n: 76 }] },
    { id: "g5", title: "Old one", cur: 3, target: 3, unit: "", due: "" }],
};
const theirs = { goals: [{ id: "h1", title: "Run <b>5</b> km", cur: 1, target: 5, unit: "km", due: "2027-01-10", start: D(10) }] };
export const goal = (page, t) => page.evaluate(t => S.goals.find(g => g.title === t), t);
export const say = page => page.textContent("#golSay");
export const card = (page, id) => page.textContent(`[data-goal="${id}"]`);

export async function goalsOn(what, fn) {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group(what + " " + name, { now: at(28, 13), mine, theirs, viewport }, async page => {
      const fits = async () => check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      await page.evaluate(() => { lsSet(".celeb", 0); }); await goTab(page, "goals"); await fn(page, name, fits);
    });
  return fails;
}
