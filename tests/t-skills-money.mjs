/* The money app's progress in Skills: arrives by itself, only adds, keeps answers out, and stays quiet for someone without it. */
import { goTab, check, ME } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";

const doc = `people/${ME.uid}/private/z-m-progress`, guest = `money/${ME.uid}`;
const t = {
  1: { d: { 0: at(22, 18), 1: at(22, 18, 5), 2: at(23, 1, 30), 3: at(23, 20) }, p: at(23, 20, 10), r: { x: "SECRET ANSWER" } },
  2: { d: { 0: at(24, 9) } }, 99: { d: { 0: "junk" } },
};
const mine = { skills: [{ id: "k1", name: "Guitar", days: { [D(24)]: 1 } }] };
const write = (page, x) => page.evaluate(([p, x]) => db.doc(p).set(x, { merge: true }), [doc, { t: x }]);
const money = page => page.evaluate(() => S.skills.filter(s => s.app === "money"));

async function linked(page, name) {
  await goTab(page, "skills"); await page.waitForSelector('[data-item="app-money"]');
  const days = Object.keys((await money(page))[0].days).sort().join();
  check(days === [D(22), D(23), D(24)].join(), "Each day a part was finished is ticked, and 1:30 AM is the day before: " + days);
  check(/Where it goes/.test(await main(page)) && /Next part: Try it/.test(await main(page)), "The card says the topic and the next part");
  await shot(page, "money-list-" + name); await page.click('[data-item="app-money"] .skhead');
  check(/1 of 64 topics passed/.test(await main(page)) && /Passed What money is/.test(await main(page)), "Its page shows topics passed and what was finished");
  await shot(page, "money-page-" + name);
  check(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "Nothing is wider than the screen");
  check(!/SECRET/.test(await page.evaluate(() => JSON.stringify(S) + JSON.stringify(localStorage))), "Answers are never copied into Duo");
  await write(page, { 2: { d: { 1: at(24, 12) } } });
  await page.waitForFunction(() => /Next part: Learn it/.test(document.querySelector("#main").textContent));
  check(true, "A part finished in the app shows up live");
  const u = await page.evaluate(() => S.updated);
  await write(page, { 1: { r: { y: 1 } } }); await page.waitForTimeout(200);
  check(await page.evaluate(() => S.updated) === u, "Nothing new to count means nothing is saved");
  await page.click(".skpg [data-act=skEdit]"); await page.click('[data-act="delSkill"]');
  await write(page, { 2: { d: { 2: at(24, 12, 30) } } }); await page.waitForTimeout(200);
  check((await money(page)).length === 0 && /You took this off/.test(await main(page)), "Taken off, it stays off");
  await page.click('[data-act="saShow"]'); check((await money(page)).length === 1, "Putting it back brings every day back");
}

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("money in skills " + name, { now: at(24, 13), viewport, mine: { ...mine, look: "clean" }, extra: { [doc]: { t } } }, page => linked(page, name));
  fails += await group("no money app", { now: at(24, 13), mine }, async page => {
    await page.evaluate(() => { saBox().can.money = false; }); await goTab(page, "skills"); await page.waitForTimeout(200);
    check((await money(page)).length === 0 && !/money/i.test(await main(page)), "Someone who isn't on the money app's list sees nothing about it");
  });
  fails += await group("invited, not started", { now: at(24, 13), mine, extra: { [guest]: { v: 1, name: "Me", t: {} } } }, async page => {
    await goTab(page, "skills"); await page.waitForSelector(".skapp");
    check(/Sign in there with me@example.com/.test(await main(page)) && (await money(page)).length === 0, "Someone invited is told which account to use");
  });
  return fails;
}
