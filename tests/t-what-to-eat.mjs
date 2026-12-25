/* What can I eat? on the Food tab (Dec 25) */
import { goTab, check } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
const food = (id, d, name, kcal, p, h = 13) => ({ id, date: D(d), name, kcal, p, c: 0, f: 0, at: at(d, h) });
const usual = [food("a1", 20, "Chicken rice bowl", 650, 45), food("a2", 21, "Chicken rice bowl", 650, 45), food("a3", 22, "Greek yogurt", 150, 15),
  food("a4", 22, "Large pizza", 1900, 80), food("a5", 23, "Banana", 105, 1),
  food("a6", 23, "Hidden soup", 200, 10), food("a7", 23, "Water", 0, 0)];
const combos = [{ id: "c1", name: "Shake + toast", n: 1, items: [{ name: "Shake", kcal: 300, p: 30, c: 0, f: 0 }, { name: "Toast", kcal: 150, p: 5, c: 0, f: 0 }] }];
const card = page => page.textContent(".wcecard");
const names = page => page.$$eval(".wcecard li", L => L.map(x => x.querySelector(".grow").firstChild.textContent));
const add = async (page, n) => { await page.click(`.wcecard button[aria-label="Add ${n}"]`); await page.waitForTimeout(200); };
const base = { foodGoal: { kcal: 2400, p: 150 }, foodHide: ["hidden soup"], combos };

export default async function () {
  let fails = 0;
  const go = (name, today, fn, more = {}) => group(name, { now: at(24, 13), theirs: {}, mine: { ...base, food: [...usual, ...today] }, ...more }, async page => { await goTab(page, "food"); await fn(page); });

  fails += await go("room left", [food("t1", 24, "Lunch", 1700, 100, 12)], async page => {
    check(/700 kcal and 50g protein left/.test(await card(page)), "It says what's left today");
    const L = await names(page);
    check(L[0] === "Chicken rice bowl", "The usual food that helps most is first");
    check(L.includes("🍱 Shake + toast"), "Combos are in it too");
    check(!L.some(n => /pizza|soup|Water/i.test(n)), "Too big, hidden and zero calorie foods are left out");
    check(/Reaches your calorie target/.test(await card(page)), "Targets get a tick"); await shot(page, "eat-laptop");
    await add(page, "Shake + toast");
    check(await page.evaluate(d => kcalOn(S, d), D(24)) === 2150, "Add logs the whole combo");
    check(/250 kcal and 15g protein left/.test(await card(page)), "Then what's left updates");
    check(!(await names(page)).includes("Chicken rice bowl"), "and the list too");
    await add(page, "Greek yogurt"); check(await page.evaluate(d => kcalOn(S, d), D(24)) === 2300, "Add logs a single food");
    await page.click("#undo"); await page.waitForTimeout(200); check(/250 kcal/.test(await card(page)), "Undo takes it back");
    await page.click('[data-act="foodDay"][data-id="-1"]'); check(!(await page.$(".wcecard")), "Other days don't show it");
  });
  fails += await go("targets reached", [food("t1", 24, "Big day", 2900, 170)], async page => {
    const t = await card(page); check(/reached your targets/.test(t) && /Still hungry/.test(t), "Past the targets it still offers food");
    check((await names(page)).length >= 5 && !/over|too much/i.test(t), "with no warning"); await shot(page, "eat-reached");
  });
  fails += await go("protein left", [food("t1", 24, "Pasta", 2500, 90)], async page => {
    check(/last 60g of protein/.test(await card(page)) && (await names(page))[0] === "Chicken rice bowl", "Only protein left: highest help first");
  });
  fails += await go("little room", [food("t1", 24, "Feast", 2326, 150)], async page => {
    check((await names(page)).join() === "Banana", "Little room: only the banana fits");
    await page.evaluate(() => { S.foodHide.push("banana"); render(); });
    check(/closest/.test(await card(page)) && (await names(page))[0] === "Greek yogurt", "Nothing fits: the closest ones");
  });
  fails += await go("phone", [food("t1", 24, "Lunch", 1700, 100, 12)], async page => {
    const w = await page.evaluate(() => { const c = document.querySelector(".wcecard"); return c.scrollWidth <= c.clientWidth && c.getBoundingClientRect().right <= innerWidth; });
    check(w, "It fits on a phone"); await shot(page, "eat-phone");
  }, { viewport: { width: 390, height: 844 } });
  fails += await group("new account", { now: at(24, 13), mine: {}, theirs: {} }, async page => {
    await goTab(page, "food"); check(/Log a few foods/.test(await card(page)), "Empty says how to start");
  });
  return fails;
}
