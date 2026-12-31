/* Morning note: sealed until 6 AM (Dec 31; Dec 24 it waited for a sleep log) */
import { goTab, check, ME } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";

export default async function () {
  let fails = 0;
  const care = [{ id: "m1", to: ME.uid, text: "go crush today", gentle: false, at: at(30, 23), mo: D(31) }];

  const mine = { subjects, sleep: [] }, theirs = { nick: "Radha", care };
  fails += await group("morning note, before 6 AM", { now: at(31, 5, 59), mine: { ...mine, sleep: [{ id: "z", date: D(31), bed: "23:00", wake: "05:30", q: 3 }] }, theirs }, async page => {
    await goTab(page, "today");
    check(/left you a morning note.*opens today at 6 AM/.test(await main(page)) && !/go crush/.test(await page.innerHTML("body")), "Before 6 the note is sealed, even with sleep logged, and its words are nowhere");
    check(!await page.isVisible("#cnBar"), "The bar waits for 6 AM too"); await shot(page, "sealed");
    await page.evaluate(() => { const n = Date.now; Date.now = () => n() + 6e4; });
    await page.waitForSelector("#cnBar button", { timeout: 32e3 });
    check(/left you a morning note/.test(await page.textContent("#cnBar")), "At 6 AM the bar comes up by itself in an open app");
    check(!/go crush/.test(await page.innerHTML("body")), "Still without the words");
    await page.click("#cnBar button"); await page.waitForTimeout(200);
    check(/go crush today/.test(await page.textContent(".care-x")), "Open shows it, no sleep needed"); await shot(page, "opened");
    check(await page.$('[data-act="careGone"][data-id="m1"]'), "Once open it stays until removed, like other notes");
  });
  fails += await group("morning note, later that day", { now: at(31, 9), mine, theirs }, async page => {
    check(await page.isVisible("#cnBar button") && await page.evaluate(() => document.getElementById("cnBadge").textContent) === "1", "Opening the app at 9 AM shows the bar and badge with no sleep logged");
  });

  fails += await group("morning note, writer", { now: at(24, 21), mine: { subjects }, theirs: { nick: "Radha", sleep: [{ id: "z", date: D(24), bed: "23:00", wake: "07:00", q: 3 }] } }, async page => {
    await goTab(page, "today");
    await page.fill('[data-form="moNote"] textarea', "sleep well"); await shot(page, "writer");
    await page.click('[data-form="moNote"] button.go'); await page.waitForTimeout(200);
    check(await page.evaluate(() => S.care[0].mo) === D(25), "A note written tonight is for tomorrow morning");
    check(!(await page.$('[data-form="moNote"]')), "The evening card goes away once it's sealed");
    await goTab(page, "duo");
    check(/opens tomorrow at 6 AM/.test(await main(page)), "Duo tab says it's still sealed");
    check(await page.evaluate(() => { const n = Date.now, D0 = Date; window.Date = class extends D0 { constructor(...a) { super(...(a.length ? a : [n() + 5 * 36e5])); } static now() { return n() + 5 * 36e5; } }; return moFor(); }) === D(25), "At 2 AM it's for the 6 AM coming up");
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
