/* Meal combos and repeat yesterday (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
const food = (id, d, name, kcal, p) => ({ id, date: D(d), name, kcal, p, c: 0, f: 0, at: at(d, 9) });

export default async function () {
  let fails = 0;
  const foods = [food("f1", 23, "Protein Shake", 340, 27), food("f2", 23, "Croissant", 180, 3), food("f3", 23, "Croissant", 180, 3)];
  fails += await group("combos", { now: at(24, 13), mine: { subjects, food: foods }, theirs: {} }, async page => {
    const kcal = () => page.evaluate(d => kcalOn(S, d), D(24));
    await goTab(page, "food"); await page.click('[data-act="cbNew"]');
    await page.fill('[data-form="combo"] [name="name"]', "Usual breakfast");
    for (const c of await page.$$('[data-form="combo"] input[type=checkbox]')) await c.check();
    await shot(page, "combo-form"); await page.click('[data-form="combo"] button.go'); await page.waitForTimeout(200);
    await page.click('[data-act="cbUse"]'); await page.waitForTimeout(200);
    check(await kcal() === 520, "One tap logs the whole combo");
    check(/1 food, 180 kcal/.test(await main(page)), "Repeat yesterday only offers what's still missing"); await shot(page, "food");
    await goTab(page, "today"); await shot(page, "today-meals"); await page.click('[data-act="cbRep"]'); await page.waitForTimeout(200);
    check(await kcal() === 700 && !(await page.$('[data-act="cbRep"]')), "Repeat from Today finishes it and the button goes away");
    await page.click("#undo"); await page.waitForTimeout(200); check(await kcal() === 520, "Undo takes it back");
  });
  return fails;
}
