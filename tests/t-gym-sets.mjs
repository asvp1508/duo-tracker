/* Editing logged sets, and changing old kg weights to lb, on the Gym tab (Jan 2) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, shot, group } from "./dec-days.mjs";
const set = (id, d, ex, w, r = 8) => ({ id, date: D(d), ex, w, r });
const mine = { subjects, unit: "lb", goals: [{ id: "g1", title: "Bench 100", src: "lift", sub: "Bench press", target: 100, unit: "kg", start: D(1) }],
  sets: [set("a", 10, "Bench press", 60), set("b", 12, "Squat", 82.5), set("c", 12, "Pull-ups", 0), set("d", 23, "Bench press", 135), ...[1, 2, 3, 4, 5].map(d => set("o" + d, d, "Deadlift", 100))] };
const w = (page, id) => page.evaluate(id => S.sets.find(s => s.id === id).w, id);
const edit = async (page, id, v) => { await page.click(`[data-act="setEd"][data-id="${id}"]`); for (const k in v) await page.fill(`[data-form="setEdit"] [name="${k}"]`, v[k]); };
const save = page => page.click('[data-form="setEdit"] .go');

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 375, height: 760 }]])
    fails += await group(name, { now: at(24, 13), viewport, mine, theirs: {} }, async page => {
      await goTab(page, "gym"); await shot(page, "units-" + name);
      check(/60 kg → 132\.5 lb/.test(await page.textContent(".uncard")) && !/Pull-ups/.test(await page.textContent(".uncard")), "It shows old and new numbers first, and skips bodyweight");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing sticks out sideways");
      await page.click('[data-act="unPick"][data-id="d"]');
      check(await page.textContent("#unGo") === "Change 7 sets to lb", "A set already in lb can be left out");
      await edit(page, "b", { w: "185" }); await save(page);
      await page.click("#unGo");
      check(await w(page, "a") === 132.5 && await w(page, "d") === 135 && await w(page, "b") === 185 && await w(page, "c") === 0, "Only the ticked kg sets change, not one fixed by hand");
      check(await page.evaluate(() => S.goals[0].target === 220.5 && S.goals[0].unit === "lb"), "The lift goal changes with them");
      await page.evaluate(() => { unConvert({}); unConvert({}); });
      check(await w(page, "a") === 132.5 && !(await page.$("#unGo")), "It can't happen twice");
      await page.evaluate(() => render()); await page.click('[data-act="unUndo"]');
      check(await w(page, "a") === 60 && await w(page, "b") === 185 && await page.evaluate(() => S.goals[0].target === 100 && unSets().length === 7), "Undo brings the old numbers back and offers it again");
      await page.click('[data-act="unNone"]');
      check(await w(page, "a") === 60 && !(await page.$(".uncard")), "Already in lb keeps every number and the card goes away");
      await page.click('[data-act="gyOlder"]'); await edit(page, "o1", { ex: "Neck curl", w: "42.5", r: "12", date: D(2) }); await shot(page, "set-edit-" + name); await save(page);
      check(await page.evaluate(d => { const s = S.sets.find(s => s.id === "o1"); return s.w === 42.5 && s.r === 12 && s.date === d && s.part === "Neck"; }, D(2)), "An older set can change exercise, weight, reps and date");
      await page.click("#undo"); check(await w(page, "o1") === 100, "Undo works on an edit");
      await page.evaluate(() => { S.unit = "kg"; render(); }); await page.click("#unGo"); await page.evaluate(() => { S.unit = "lb"; render(); }); await page.click("#unGo");
      check(await w(page, "d") === 135 && await w(page, "a") === 60, "There and back gives the same numbers");
      await page.fill('[data-form="set"] [name="ex"]', "Squat"); await page.fill('[data-form="set"] [name="w"]', "200"); await page.fill('[data-form="set"] [name="r"]', "5"); await page.click('[data-form="set"] .go');
      check(!(await page.$("#unGo")), "New sets remember their unit");
    });
  fails += await group("kg", { now: at(24, 13), mine: { ...mine, unit: "kg" }, theirs: {} }, async page => { await goTab(page, "gym"); check(!(await page.$(".uncard")), "Someone who stays on kg sees nothing new"); });
  return fails;
}
