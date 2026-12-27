/* Fixing a food you already logged (Dec 27): the row turns into a form, only that entry changes, Undo works */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
const food = [
  { id: "f1", date: D(24), name: "Chicken <b>rice</b>", kcal: 520, p: 38.25, c: 60, f: 12, at: at(24, 12) },
  { id: "f2", date: D(24), name: "Mango lassi with extra long name", kcal: 180, p: 4, c: 30, f: 5, at: at(24, 12) },
];
const form = '[data-form="foodFix"]';

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("food edit " + name, { now: at(24, 13), mine: { food }, theirs: { food }, viewport }, async page => {
      const get = id => page.evaluate(i => S.food.find(f => f.id === i), id);
      const open = id => page.click(`[data-act="foodFix"][data-id="${id}"]`);
      await goTab(page, "food"); await shot(page, name + "-list");
      await open("f1"); await page.waitForSelector(form); await shot(page, name + "-form");
      check(await page.inputValue(form + ' [name="label"]') === "Chicken <b>rice</b>", "The form opens with what I logged");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      await page.fill(form + ' [name="kcal"]', "999"); await page.evaluate(() => render());
      check(await page.inputValue(form + ' [name="kcal"]') === "999", "An edit survives a redraw");
      await page.click('[data-act="foodFixCancel"]'); check((await get("f1")).kcal === 520 && !(await page.$(form)), "Cancel changes nothing");
      await open("f1"); check(await page.inputValue(form + ' [name="kcal"]') === "520", "A cancelled edit doesn't come back");
      await page.fill(form + ' [name="kcal"]', "450.5"); await page.fill(form + ' [name="label"]', "Chicken bowl"); await page.click(form + " .go");
      const x = await get("f1");
      check(x.kcal === 450.5 && x.name === "Chicken bowl" && x.p === 38.25 && x.at === food[0].at, "Save fixes the entry and leaves the rest alone");
      check((await get("f2")).kcal === 180 && (await page.evaluate(() => S.food.length)) === 2, "Nothing else changes and nothing is added");
      check(/630\.5 \/ /.test(await main(page)), "The day's total follows");
      await page.click("#undo"); check((await get("f1")).kcal === 520, "Undo puts it back");
      await open("f2"); await page.fill(form + ' [name="date"]', D(23)); await page.press(form + ' [name="kcal"]', "Enter");
      check((await get("f2")).date === D(23) && !/Mango lassi/.test(await page.textContent("#main .list")), "It can move to another day");
      await page.evaluate(() => { peek = { id: Object.keys(buddies)[0], tab: "food" }; tab = "duo"; render(); });
      check(/Mango lassi/.test(await main(page)) && !(await page.$('[data-act="foodFix"]')), "No Edit on my duo's food");
    });
  return fails;
}
