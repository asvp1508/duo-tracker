/* Sleep tab dropdowns (Dec 25): your duo's app syncing doesn't shut them or undo what you picked */
import { goTab, check, BUD } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";

const sync = (page, n) => page.evaluate(async ([uid, n]) => { const d = firebase.firestore().doc(`people/${uid}/parts/core`), o = JSON.parse((await d.get()).data().json); o.updated = Date.now(); o.water = { "2026-12-20": n }; await d.set({ json: JSON.stringify(o) }); }, [BUD.uid, n]);
const got = (page, n) => page.evaluate(([id, n]) => buddies[id].water["2026-12-20"] === n, [BUD.uid, n]);
const open = (page, t) => page.evaluate(t => [...document.querySelectorAll("#main details")].find(d => d.querySelector("summary").textContent === t).open, t);
const val = (page, n) => page.$eval(`#sleepForm [name="${n}"]`, e => e.value);

async function sleepTab(page) {
  await goTab(page, "sleep"); await page.waitForTimeout(800);
  await page.click('summary:has-text("Fix a time")'); await page.click('summary:has-text("Sleep target")');
  await page.click('.ly-fold>button:has-text("All nights")');
  await page.selectOption('#sleepForm [name="for"]', BUD.uid); await page.selectOption('#sleepForm [name="q"]', "5");
  await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(800);
  await sync(page, 3); await page.waitForTimeout(400); await page.evaluate(() => render());
  check(await got(page, 3), "The sync came in");
  check(await open(page, "Fix a time") && await open(page, "Sleep target"), "Fix a time and Sleep target stay open");
  check(await page.isVisible('.ly-body h2:has-text("Recent nights")'), "So does All nights");
  check(await val(page, "for") === BUD.uid && await val(page, "q") === "5", "Who slept and How rested keep what you picked");
  await page.click('summary:has-text("Sleep target")'); await page.evaluate(() => render());
  check(!await open(page, "Sleep target"), "Closing one keeps it closed");

  await page.focus('#sleepForm [name="q"]'); await page.evaluate(() => { document.querySelector('#sleepForm [name="q"]').mark = 1; }); await page.waitForTimeout(800);
  await sync(page, 4); await page.waitForTimeout(400);
  check(await page.$eval('#sleepForm [name="q"]', e => e.mark === 1), "A list you have open isn't replaced under you");
  await page.selectOption('#sleepForm [name="q"]', "2"); await page.evaluate(() => render());
  check(await val(page, "q") === "2", "Then your pick stays");

  await page.focus('.sdhand[data-h="bed"]'); await page.keyboard.press("ArrowRight"); await page.evaluate(() => { document.activeElement.blur(); render(); });
  check(await val(page, "bed") === "23:35", "A time set on the dial stays");
  await page.click('.list li:has-text("Dec 23") [data-act="editSleep"]'); await page.evaluate(() => { document.activeElement.blur(); render(); });
  check(await val(page, "date") === D(23) && await val(page, "bed") === "00:40" && await val(page, "for") === "", "So does a night you're editing");
  await page.click("#sleepForm button.go");
  check(await page.evaluate(d => S.sleep.find(e => e.date === d).bed, D(23)) === "00:40" && await val(page, "q") === "3", "Saving works and the form starts fresh");
  await page.click('summary:has-text("Sleep target")'); await page.fill('[data-form="sleepGoal"] input', "7.5"); await page.click('[data-form="sleepGoal"] button');
  check(await page.evaluate(() => S.sleepGoal) === 7.5 && !await open(page, "Sleep target"), "Saving a section closes it");
}

export default async function () {
  let fails = 0;
  const sleep = [22, 23, 24].map(d => ({ id: "z" + d, date: D(d), bed: "00:40", wake: "07:00", q: 4 }));
  for (const [name, viewport] of [["laptop", { width: 1366, height: 768 }], ["phone", { width: 390, height: 844 }]])
    fails += await group(name, { now: at(25, 12, 50), viewport, mine: { look: "clean", subjects, sleep, abed: at(25, 3) }, theirs: { nick: "Dhiya" } }, sleepTab);
  return fails;
}
