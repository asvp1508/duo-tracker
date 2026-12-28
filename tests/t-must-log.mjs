/* Durham logs every day (Dec 28): the bar on every tab, the full-screen list, calories and protein, and nobody else sees it */
import { goTab, check } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
import { her, due, sheet } from "./must-log-her.mjs";
const brk = [{ id: "b1", kind: "school", from: D(20), to: D(31), name: "" }];

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("must log " + name, { now: at(28, 21, 30), mine: { look: "clean", breaks: brk }, viewport }, async page => {
      check(!(await due(page)).length && !(await page.isVisible("#mlBar")), "Nothing for anyone else");
      await her(page);
      check((await due(page)).join() === "sleep:28:Sleep,food:28:Breakfast, Lunch, Dinner,water:28:Water,reflect:28:Reflection", "Asks for all four, on a school break too, and nothing before Dec 28");
      for (const t of ["today", "chat", "study", "settings"]) { await goTab(page, t); await page.waitForTimeout(150);
        const r = await page.evaluate(() => { const b = document.getElementById("mlBar").getBoundingClientRect(); return b.height > 40 && b.top >= 0 && b.bottom < innerHeight && document.documentElement.scrollWidth <= innerWidth; });
        check(r, "The bar shows on " + t); await shot(page, name + "-" + t); }
      await page.evaluate(() => scrollTo(0, 9999)); check(await page.evaluate(() => document.getElementById("mlBar").getBoundingClientRect().top >= 0), "And stays while scrolling");
      await goTab(page, "chat"); await page.fill("#chatIn", "hey"); await page.evaluate(() => mlTick());
      check(!(await sheet(page)), "Never cuts off a message being typed");
      await page.press("#chatIn", "Enter"); await page.waitForTimeout(300); await page.evaluate(() => mlTick());
      check(await sheet(page), "Sending works, then the full-screen list comes up in chat"); await shot(page, name + "-sheet");
      await page.click("#mlSheet .mllater"); await page.evaluate(() => mlTick()); check(!(await sheet(page)), "Not now closes it");
      await page.evaluate(() => { lsSet(".mlNext", 0); mlTick(); }); check(await sheet(page), "And it comes back");
      await page.click('#mlSheet li:nth-child(2) button'); await page.fill('[data-form="food"] [name="label"]', "Black coffee"); await page.fill('[data-form="food"] [name="kcal"]', "0");
      await page.click('[data-form="food"] .go'); check(await page.evaluate(() => !S.food.length), "Food can't be added without protein"); await shot(page, name + "-food");
      await page.fill('[data-form="food"] [name="p"]', "0"); await page.click('[data-form="food"] .go');
      check(await page.evaluate(() => S.food.length === 1 && mlFull(S.food[0])), "A typed 0 counts"); check((await due(page)).includes("food:28:Lunch, Dinner"), "One food covers one meal");
      await page.evaluate(() => change(() => S.food.push({ id: "dum", date: today(), name: "Rice", kcal: 200, p: 0, at: Date.now() })));
      check((await due(page)).includes("nums:28:Protein for Rice"), "A food without protein is asked about");
      await page.click('#mlBar button:has-text("Rice")'); check(await page.inputValue('[data-form="foodFix"] [name="p"]') === "", "It opens with protein empty"); await shot(page, name + "-fix");
      await page.fill('[data-form="foodFix"] [name="p"]', "4"); await page.click('[data-form="foodFix"] .go'); check(!(await due(page)).some(x => /Rice/.test(x)), "Filling it in clears it");
      await page.click(".mlhead"); await page.click('#mlSheet li:has-text("Dinner") .linkb'); check(!(await due(page)).some(x => /food/.test(x)), "That's all I ate settles the rest");
      await page.click('#mlSheet button:has-text("Sleep")'); check(await page.inputValue('#sleepForm [name="date"]') === D(28), "Sleep opens on the right night"); await page.evaluate(() => { S.sleep.push({ id: "z", date: "2026-12-28", bed: "23:00", wake: "07:00", q: 3 }); S.water["2026-12-28"] = 5; rfEdit("2026-12-28", "mood", "4"); render(); });
      check(!(await page.isVisible("#mlBar")) && !(await due(page)).length, "All in: the bar is gone");
    });
  return fails;
}
