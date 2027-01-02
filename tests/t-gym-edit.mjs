/* Neck, and editing the exercises under each body part on the Gym tab (Jan 2) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, shot, group } from "./dec-days.mjs";
const mine = { subjects, unit: "lb", goals: [{ id: "g1", title: "Bench", src: "lift", sub: "Bench press", target: 200 }],
  sets: [{ id: "a", date: D(20), ex: "Bench press", w: 135, r: 8 }, { id: "b", date: D(23), ex: "Neck curl", w: 25, r: 15 }] };
const pick = (page, p) => page.click(`[data-act="gymPart"][data-id="${p}"]`);
const list = page => page.evaluate(() => exList(ui.gymPart).join());
const add = async (page, n) => { await page.fill('[data-form="gyAdd"] [name="label"]', n); await page.click('[data-form="gyAdd"] button'); };
const tap = (page, act, id) => page.click(`[data-act="${act}"][data-id="${id}"]`);

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 375, height: 760 }]])
    fails += await group(name, { now: at(24, 13), viewport, mine, theirs: {} }, async page => {
      await goTab(page, "gym");
      check(await page.evaluate(() => recovery(S).neck.left === 0 && recovery(S).neck.last && partOf({ ex: "Neck curl" }) === "Neck" && partOf({ ex: "Chin tucks" }) === "Neck"), "A neck set counts for the neck, not arms or back");
      check(await page.evaluate(() => rcExMuscles({ ex: "Behind the neck press" })[0][0] !== "neck"), "Behind the neck press isn't a neck exercise");
      await pick(page, "Neck"); check(/Neck extension/.test(await page.textContent(".gexs")), "Neck has its exercises"); await shot(page, "gym-neck-" + name);
      await pick(page, "Chest"); await page.click(".gyed");
      await add(page, "  Cable   fly "); await add(page, "bench PRESS");
      check((await list(page)).endsWith("Dips,Cable fly") && !(await list(page)).includes("PRESS"), "Adds one, and not the same one twice");
      await tap(page, "gyUp", "Cable fly"); await tap(page, "gyDel", "Push-ups");
      check(await list(page) === "Bench press,Incline bench press,Dumbbell press,Chest fly,Cable fly,Dips", "Moves and removes");
      await tap(page, "gyRen", "Bench press"); await shot(page, "gym-edit-" + name);
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing sticks out sideways");
      await page.fill('[data-form="gyRen"] [name="label"]', "Barbell \"flat\" press"); await page.click('[data-form="gyRen"] .go');
      check(await page.evaluate(() => { const s = S.sets.find(s => s.id === "a"); return s.ex === 'Barbell "flat" press' && partOf(s) === "Chest" && S.goals[0].sub === s.ex; }), "Renaming brings the logged sets and the goal along");
      await page.click('[data-act="gyEdit"]'); await page.click('.gexs >> text=Cable fly');
      await page.fill('[data-form="set"] [name="w"]', "30"); await page.fill('[data-form="set"] [name="r"]', "12"); await page.click('[data-form="set"] button.go');
      check(await page.evaluate(() => S.sets.at(-1).ex === "Cable fly" && S.sets.at(-1).part === "Chest"), "Your own exercise logs under its body part");
      await pick(page, "Back"); check(await list(page) === await page.evaluate(() => PARTS.Back.join()), "Other body parts stay as they were");
      await pick(page, "Chest"); await page.click(".gyed"); await page.click('[data-act="gyReset"]');
      check(await list(page) === await page.evaluate(() => PARTS.Chest.join()) && !(await page.$('[data-act="gyReset"]')), "The starting list comes back");
      check(await page.evaluate(() => { const b = { gymList: { Chest: ["A", "B"] } }, m = merge3(b, { gymList: { Chest: ["A", "B", "C"] } }, { gymList: { Chest: ["A", "B"], Neck: ["D"] } }, true); return m.gymList.Chest.join() === "A,B,C" && m.gymList.Neck.join() === "D"; }), "Edits from two devices both stay");
    });
  return fails;
}
