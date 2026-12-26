/* Morning note: sealed until they log their sleep (Dec 24) */
import { goTab, check, ME, BUD } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";

export default async function () {
  let fails = 0;
  const care = [{ id: "m1", to: ME.uid, text: "go crush today", gentle: false, at: at(23, 23), mo: D(24) }];

  fails += await group("morning note, reader", { now: at(24, 8), mine: { subjects }, theirs: { nick: "Radha", care } }, async page => {
    await goTab(page, "today");
    check(/left you a morning note/.test(await main(page)) && !/go crush/.test(await page.innerHTML("#main")), "Before sleep is logged the note shows sealed, without its words");
    await shot(page, "sealed");
    await page.click('[data-act="moLog"]'); await page.waitForTimeout(200);
    await page.click('[data-form="sleep"] button.go'); await page.waitForTimeout(300);
    check(await page.evaluate(() => tab) === "today" && /go crush today/.test(await page.textContent(".care-x")), "Logging sleep opens it and lands on Today");
    await shot(page, "opened");
    check(await page.$('[data-act="careGone"][data-id="m1"]'), "Once open it stays until removed, like other notes");
  });

  fails += await group("morning note, writer", { now: at(24, 21), mine: { subjects }, theirs: { nick: "Radha", sleep: [{ id: "z", date: D(24), bed: "23:00", wake: "07:00", q: 3 }] } }, async page => {
    await goTab(page, "today");
    await page.fill('[data-form="moNote"] textarea', "sleep well"); await shot(page, "writer");
    await page.click('[data-form="moNote"] button.go'); await page.waitForTimeout(200);
    check(await page.evaluate(() => S.care[0].mo) === D(25), "A note written tonight is for tomorrow morning");
    check(!(await page.$('[data-form="moNote"]')), "The evening card goes away once it's sealed");
    await goTab(page, "duo");
    check(/opens when Dhiya logs sleep/.test(await main(page)), "Duo tab says it's still sealed");
    check(await page.evaluate(b => { buddies[b].sleep = []; return moFor(b); }, BUD.uid) === D(25), "In the evening it's tomorrow even if they never logged today");
  });

  fails += await group("morning note, phone", { now: at(24, 21), mine: { subjects }, theirs: { nick: "Radha" }, viewport: { width: 360, height: 740 } }, async page => {
    await goTab(page, "today"); const box = '[data-form="moNote"] textarea', seen = () => page.isVisible(box);
    check(!await seen(), "On a phone the note is one row at first");
    await page.click('[data-act="moWrite"]'); check(await seen() && await page.evaluate(q => document.activeElement === document.querySelector(q), box), "Write opens the box, ready to type");
    await page.fill(box, "sleep well"); await page.evaluate(() => { document.activeElement.blur(); ui.moWrite = ""; render(); });
    check(await seen() && await page.inputValue(box) === "sleep well", "A note you started stays open, so it can't get lost");
    await page.click('[data-form="moNote"] button.go'); await page.waitForTimeout(200);
    check(await page.evaluate(() => S.care[0].text) === "sleep well" && !await page.$(".mocard"), "Sealing it works from a phone");
  });
  return fails;
}
