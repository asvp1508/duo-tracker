/* Your day, 3 at a time: groups of 3 on Today, each one opens the right place and the bar brings you to the next. */
import { goTab, check } from "./harness.mjs";
import { at, main, shot, group } from "./dec-days.mjs";
import { mine, rows } from "./day-guide-seed.mjs";

const day = (name, viewport) => group("day " + name, { now: at(24, 13), viewport, mine }, async page => {
  await goTab(page, "today"); await page.waitForTimeout(300);
  check(await rows(page) === "sleep dq skills", "Three things show, no food or water");
  check(await page.isVisible(".dgcard"), "The card is on the first page of Today");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(wide <= 0, "Nothing is wider than the screen " + wide);
  await shot(page, "day-1-" + name);
  await page.click('.dgcard [data-act="dgGo"][data-id="sleep"]'); await page.waitForTimeout(350);
  check(await page.evaluate(() => tab) === "sleep" && await page.isVisible("#dgBar"), "Log goes to Sleep with the bar at the bottom");
  await shot(page, "day-2-" + name);
  await page.click('#sleepForm button.go'); await page.waitForTimeout(200);
  check(/Done\. Next: Brain check/.test(await page.textContent("#dgBar")), "Logging it ticks it off by itself and offers the next");
  await page.click('#dgBar .go'); await page.waitForTimeout(300); check(await page.evaluate(() => !!brcG) && !(await page.$("#dgBar")), "Next opens it");
  await page.evaluate(() => { brcClose(); brcSave({ d: today(), at: Date.now(), ms: 300, f: 250, sl: 0, e: 0, n: 8, k: "t" }); goTo("today"); });
  check(await rows(page) === "sleep+ brain+ dq", "Done ones stay ticked until the group is finished");
  await page.click('[data-act="dgGo"][data-id="dq"]'); await page.waitForTimeout(350);
  check(await page.isVisible(".dqcard"), "The duo question is on screen"); await page.fill('[data-form="dq"] input', "Pizza"); await page.click('[data-form="dq"] button');
  await page.click('#dgBar [data-tab="today"]');
  check(!(await page.$("#dgBar")) && await rows(page) === "skills todos study", "The bar goes away on Today and the next 3 come up");
  await page.click('[data-act="dgSkip"][data-id="skills"]'); check(await rows(page) === "todos study", "Skip moves the next one up");
  await page.click("#undo"); check(await rows(page) === "skills todos study", "Undo brings it back");
  await page.evaluate(() => { change(() => S.skills.forEach(s => s.days[today()] = 1)); ACT.todo("t1"); });
  check(await rows(page) === "skills+ todos+ study", "Then what's left of the day");
  await page.evaluate(() => { const e = Date.now(); change(() => S.time.push({ id: "x", cat: "Study", subjectId: "s1", start: e - 30 * 6e4, end: e })); });
  check(/That's it until tonight/.test(await main(page)) && /1 more from 6 PM/.test(await main(page)), "Evening things wait"); await shot(page, "day-3-" + name);
  await page.click('.dgwait [data-act="dgPick"]'); check(await rows(page) === "refl", "They can be done early");
  await goTab(page, "today"); await page.click('[data-act="dgEdit"]'); await shot(page, "day-4-" + name);
  await page.uncheck('#dgSheet [name=dq]'); await page.check('#dgSheet [name=gym]'); await page.click("#dgSheet .go");
  check(await page.evaluate(() => !dgList().some(r => r.x.k === "dq") && dgList().some(r => r.x.k === "gym")), "Edit picks what's in it");
});

export default async () => await day("laptop") + await day("phone", { width: 390, height: 844 });
